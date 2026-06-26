import tempfile
import unittest
from datetime import datetime
from pathlib import Path

from agent.agent_models import ArticleSummary, DigestArticle, DigestItem
from agent.digest_agent import main
from agent.digest_renderer import render_digest
from agent.ollama_client import parse_summary, prepare_article_context


class DigestRendererTest(unittest.TestCase):
    def test_renderer_does_not_include_description_as_fulltext(self):
        article = DigestArticle(
            article_id=1,
            title="Test Article",
            url="https://example.com/article",
            source="example.com",
            date="2026-06-26",
            score=1.5,
            tags=["Technology"],
            description="FULLTEXT_SHOULD_NOT_APPEAR",
        )
        item = DigestItem(
            article=article,
            summary=ArticleSummary(summary="Short summary."),
        )

        html = render_digest("2026-06-26", [item], datetime(2026, 6, 26, 12, 0, 0))

        self.assertIn("Short summary.", html)
        self.assertIn("Original lesen", html)
        self.assertNotIn("FULLTEXT_SHOULD_NOT_APPEAR", html)


class OllamaParsingTest(unittest.TestCase):
    def test_parse_summary_json(self):
        summary = parse_summary(
            '{"summary":"Kurz.","key_points":["A","B"],"why_relevant":"Relevant.","concepts":["X"]}'
        )

        self.assertEqual(summary.summary, "Kurz.")
        self.assertEqual(summary.key_points, ["A", "B"])
        self.assertEqual(summary.concepts, ["X"])

    def test_parse_summary_uses_available_summary_from_incomplete_json(self):
        summary = parse_summary('{"summary":"Der Artikel nennt konkrete Fakten."')

        self.assertEqual(summary.summary, "Der Artikel nennt konkrete Fakten.")

    def test_prepare_article_context_removes_common_page_chrome(self):
        context = prepare_article_context(
            "heise+ entdecken Newsletter Anzeige Special. Anzeige Der NUC hat 16 Kerne und Wi-Fi 7. "
            "Er kostet etwa 660 Euro und bietet Thunderbolt 4."
        )

        self.assertNotIn("Newsletter", context)
        self.assertIn("16 Kerne", context)


class DigestCliTest(unittest.TestCase):
    def test_dry_run_writes_no_digest_file(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            db_path = Path(temp_dir) / "missing.db"
            output_dir = Path(temp_dir) / "digests"

            import os

            old_database_path = os.environ.get("DATABASE_PATH")
            old_output_dir = os.environ.get("DIGEST_OUTPUT_DIR")
            os.environ["DATABASE_PATH"] = str(db_path)
            os.environ["DIGEST_OUTPUT_DIR"] = str(output_dir)
            try:
                exit_code = main(["--dry-run"])
            finally:
                if old_database_path is None:
                    os.environ.pop("DATABASE_PATH", None)
                else:
                    os.environ["DATABASE_PATH"] = old_database_path
                if old_output_dir is None:
                    os.environ.pop("DIGEST_OUTPUT_DIR", None)
                else:
                    os.environ["DIGEST_OUTPUT_DIR"] = old_output_dir

            self.assertEqual(exit_code, 1)
            self.assertFalse(output_dir.exists())


if __name__ == "__main__":
    unittest.main()
