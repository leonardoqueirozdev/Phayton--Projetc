from pathlib import Path
import pytest
import downloader


def test_extract_video_id_watch_and_short_url():
    assert downloader.extract_video_id("https://www.youtube.com/watch?v=dQw4w9WgXcQ") == "dQw4w9WgXcQ"
    assert downloader.extract_video_id("https://youtu.be/dQw4w9WgXcQ?si=abc123") == "dQw4w9WgXcQ"
    assert downloader.extract_video_id("https://www.youtube.com/shorts/abcDEF12345") == "abcDEF12345"


def test_extract_video_id_invalid_cases():
    assert downloader.extract_video_id("") is None
    assert downloader.extract_video_id("https://example.com/watch?v=dQw4w9WgXcQ") is None
    assert downloader.extract_video_id("https://www.youtube.com/watch") is None
    assert downloader.extract_video_id("not-a-url") is None


def test_is_valid_youtube_url():
    assert downloader.is_valid_youtube_url("https://m.youtube.com/watch?v=abc123") is True
    assert downloader.is_valid_youtube_url("http://youtu.be/abc123") is True
    assert downloader.is_valid_youtube_url("https://google.com") is False


def test_build_output_folder_creates_directory(tmp_path: Path):
    target = tmp_path / "nova_pasta" / "videos"
    created = downloader.build_output_folder(str(target))
    assert created.exists()
    assert created.is_dir()


def test_select_format_string():
    audio_fmt = downloader.select_format_string(audio_only=True)
    assert "bestaudio" in audio_fmt

    video_720 = downloader.select_format_string(audio_only=False, quality="720p")
    video_1080 = downloader.select_format_string(audio_only=False, quality="1080p")
    assert "+" not in video_720
    assert "+" not in video_1080
    assert isinstance(video_720, str) and len(video_720) > 0
    assert isinstance(video_1080, str) and len(video_1080) > 0


def test_build_ydl_options_contains_expected_keys(tmp_path: Path):
    opts = downloader.build_ydl_options(tmp_path, audio_only=False, quality="720p")
    assert opts["noplaylist"] is True
    assert str(tmp_path) in opts["outtmpl"]
    assert "format" in opts and isinstance(opts["format"], str) and len(opts["format"]) > 0
    assert "+" not in opts["format"]


def test_parse_user_choice():
    assert downloader.parse_user_choice("s") is True
    assert downloader.parse_user_choice("Sim") is True
    assert downloader.parse_user_choice("n") is False
    assert downloader.parse_user_choice("") is False


def test_download_media_raises_value_error_on_invalid_url(tmp_path: Path):
    with pytest.raises(ValueError):
        downloader.download_media("https://invalid.example.com/video", output_dir=str(tmp_path))


def test_download_media_calls_yt_dlp_with_valid_url(tmp_path: Path, monkeypatch):
    recorded = {}

    class DummyYoutubeDL:
        def __init__(self, opts):
            recorded["opts"] = opts

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc_val, exc_tb):
            return False

        def download(self, urls):
            recorded["urls"] = urls

    monkeypatch.setattr(downloader.yt_dlp, "YoutubeDL", DummyYoutubeDL)

    result_dir = downloader.download_media(
        "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        output_dir=str(tmp_path / "saida"),
        audio_only=True,
    )

    assert result_dir.exists()
    assert recorded["urls"] == ["https://www.youtube.com/watch?v=dQw4w9WgXcQ"]
    assert "bestaudio" in recorded["opts"]["format"]