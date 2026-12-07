from pathlib import Path
from urllib.parse import parse_qs, urlparse
import yt_dlp

VALID_YOUTUBE_HOSTS = {
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtu.be",
    "www.youtu.be",
}

QUALITY_FORMATS = {
    "best": "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
    "1080p": "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best",
    "720p": "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best",
    "480p": "bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480][ext=mp4]/best",
}


def extract_video_id(url: str) -> str | None:
    """Extrai o ID do vídeo de URLs comuns do YouTube ou retorna None."""
    if not url or not isinstance(url, str):
        return None

    cleaned = url.strip()
    if not cleaned:
        return None

    parsed = urlparse(cleaned)
    host = parsed.netloc.lower()
    if parsed.scheme not in {"http", "https"} or host not in VALID_YOUTUBE_HOSTS:
        return None

    if host in {"youtu.be", "www.youtu.be"}:
        video_id = parsed.path.lstrip("/").split("/")[0]
        return video_id if video_id else None

    if parsed.path == "/watch":
        query_ids = parse_qs(parsed.query).get("v")
        if query_ids and query_ids[0].strip():
            return query_ids[0].strip()
        return None

    for prefix in ("/shorts/", "/embed/", "/live/", "/v/"):
        if parsed.path.startswith(prefix):
            video_id = parsed.path[len(prefix) :].split("/")[0]
            return video_id if video_id else None

    return None


def is_valid_youtube_url(url: str) -> bool:
    """Verifica se a URL corresponde a um vídeo válido do YouTube."""
    return extract_video_id(url) is not None


def build_output_folder(base_dir: str = "downloads") -> Path:
    """Garante a existência da pasta de destino e retorna o objeto Path."""
    folder_name = base_dir.strip() if base_dir and base_dir.strip() else "downloads"
    folder = Path(folder_name)
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def select_format_string(audio_only: bool = False, quality: str = "best") -> str:
    """Define a string de formato para o yt-dlp conforme áudio ou qualidade de vídeo."""
    if audio_only:
        return "bestaudio[ext=m4a]/bestaudio/best"
    normalized_quality = (quality or "best").strip().lower()
    return QUALITY_FORMATS.get(normalized_quality, QUALITY_FORMATS["best"])


def build_ydl_options(
    output_dir: Path,
    audio_only: bool = False,
    quality: str = "best",
    progress_hook=None,
) -> dict:
    """Monta o dicionário de configuração utilizado pelo yt-dlp."""
    options = {
        "outtmpl": str(output_dir / "%(title)s [%(id)s].%(ext)s"),
        "noplaylist": True,
        "format": select_format_string(audio_only=audio_only, quality=quality),
    }
    if progress_hook is not None:
        options["progress_hooks"] = [progress_hook]
    return options


def parse_user_choice(answer: str) -> bool:
    """Converte respostas textuais afirmativas (pt/en) em valor booleano."""
    if not answer or not isinstance(answer, str):
        return False
    return answer.strip().lower() in {"s", "sim", "y", "yes", "true", "1"}


def download_media(
    url: str,
    output_dir: str = "downloads",
    audio_only: bool = False,
    quality: str = "best",
    progress_hook=None,
) -> Path:
    """Valida a entrada, prepara o destino e executa o download via yt-dlp."""
    cleaned_url = url.strip() if isinstance(url, str) else ""
    if not is_valid_youtube_url(cleaned_url):
        raise ValueError("URL inválida. Informe um link válido de vídeo do YouTube.")

    dest_folder = build_output_folder(output_dir)
    ydl_opts = build_ydl_options(
        output_dir=dest_folder,
        audio_only=audio_only,
        quality=quality,
        progress_hook=progress_hook,
    )

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([cleaned_url])
    except yt_dlp.utils.DownloadError as err:
        raise RuntimeError(f"Falha no download do vídeo: {err}") from err

    return dest_folder