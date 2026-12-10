import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from app_generator.errors import ResponseContractError
from app_generator.generation.protocol import GenerationProtocol
from app_generator.runtime.run_context import RunContext


class RepairDiagnosticsTests(unittest.TestCase):
    def test_exhaustion_is_bounded_and_does_not_leak_exception_or_content(self):
        with tempfile.TemporaryDirectory() as root:
            context = RunContext.create(Path(root))
            protocol = GenerationProtocol(None, context)
            with patch.object(protocol, '_stage', side_effect=ResponseContractError('PRIVATE RESPONSE SECRET')) as stage:
                with self.assertRaisesRegex(ResponseContractError, 'RESPONSE_SHAPE; 3 attempts exhausted'):
                    protocol._repair_stage('repair-test', {'id': 'PRIVATE CONTENT'}, lambda: 'PRIVATE PROMPT')
            self.assertEqual(stage.call_count, 3)
            raw = (context.diagnostics / 'repair-test-repair.json').read_text()
            self.assertNotIn('PRIVATE', raw)
            report = json.loads(raw)
            self.assertEqual(report['outcome'], 'exhausted')
            self.assertEqual([row['attempt'] for row in report['failures']], [1, 2, 3])
            self.assertFalse((context.batches / 'repair-test.json').exists())

    def test_failure_categories_and_valid_recovery(self):
        for category, hook in [('STABLE_CONTRACT', '_assert_stable_activity_contract'),
                               ('SCHEMA_OR_PLAN', 'validate_activity_batch'),
                               ('INTERACTION_SOLUTION', '_assert_complete_interaction_solution')]:
            with self.subTest(category=category), tempfile.TemporaryDirectory() as root:
                context = RunContext.create(Path(root))
                protocol = GenerationProtocol(None, context)
                document = {'id': 'synthetic', 'type': 'mcq'}
                with patch.object(protocol, '_stage', return_value=document), \
                     patch.object(protocol, '_assert_stable_activity_contract') as stable, \
                     patch('app_generator.generation.protocol.validate_activity_batch') as schema, \
                     patch.object(protocol, '_assert_complete_interaction_solution') as solution:
                    {'_assert_stable_activity_contract': stable, 'validate_activity_batch': schema,
                     '_assert_complete_interaction_solution': solution}[hook].side_effect = [ValueError('PRIVATE'), None]
                    self.assertEqual(protocol._repair_stage('repair-test', document, lambda: ''), document)
                report = json.loads((context.diagnostics / 'repair-test-repair.json').read_text())
                self.assertEqual(report['outcome'], 'recovered')
                self.assertEqual(report['failures'], [{'attempt': 1, 'category': category}])
