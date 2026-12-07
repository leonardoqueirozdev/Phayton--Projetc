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
    """Seleciona formato de áudio ou um fluxo único compatível para vídeo."""
    if audio_only:
        return "bestaudio[ext=m4a]/bestaudio/best"

    height_map = {
        "1080p": "[height<=1080]",
        "720p": "[height<=720]",
        "480p": "[height<=480]",
        "best": "",
    }
    h_filter = height_map.get((quality or "best").strip().lower(), "")
    if h_filter:
        return f"b{h_filter}[ext=mp4]/b{h_filter}/b/best/worst"
    return "b[ext=mp4]/b/best/worst"


def get_usage_notice() -> str:
    """Retorna informações úteis sobre formatos de arquivo, tamanho/qualidade e uso."""
    return (
        "Tipos de arquivo: vídeo geralmente em .mp4 (fluxo único disponível) ou "
        "apenas áudio em .m4a quando 'Baixar apenas áudio' está marcado. "
        "Tamanho e qualidade: o tamanho do arquivo varia conforme a duração e os "
        "formatos disponíveis para o vídeo; sem ffmpeg no PATH, resoluções altas "
        "que exigem junção de faixas podem não estar disponíveis. "
        "Utilize apenas com conteúdos permitidos ou para os quais possua autorização."
    )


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