from pathlib import Path
import sys
import threading
import tkinter as tk
from tkinter import filedialog, messagebox, ttk

CURRENT_DIR = Path(__file__).resolve().parent
if str(CURRENT_DIR) not in sys.path:
    sys.path.insert(0, str(CURRENT_DIR))

from downloader import build_output_folder, download_media, is_valid_youtube_url


def format_progress_text(status_data: dict) -> str:
    """Formata uma mensagem de status legível a partir do hook do yt-dlp."""
    status = status_data.get("status")
    if status == "downloading":
        percent = (status_data.get("_percent_str") or "").strip()
        speed = (status_data.get("_speed_str") or "").strip()
        eta = (status_data.get("_eta_str") or "").strip()
        parts = [p for p in (percent, f"Vel: {speed}" if speed else "", f"ETA: {eta}" if eta else "") if p]
        return "Baixando: " + " | ".join(parts) if parts else "Baixando..."
    if status == "finished":
        return "Finalizando arquivo..."
    return "Processando..."


def create_main_window() -> tk.Tk:
    """Constrói e configura a janela principal do Downloader do YouTube."""
    root = tk.Tk()
    root.title("Downloader do YouTube - CSE 111")
    root.geometry("560x285")
    root.resizable(False, False)

    url_var = tk.StringVar()
    folder_var = tk.StringVar(value=str(build_output_folder(str(CURRENT_DIR / "downloads"))))
    quality_var = tk.StringVar(value="best")
    audio_only_var = tk.BooleanVar(value=False)
    status_var = tk.StringVar(value="Pronto para iniciar.")

    frame = ttk.Frame(root, padding=16)
    frame.grid(row=0, column=0, sticky="nsew")

    ttk.Label(frame, text="URL do YouTube:").grid(row=0, column=0, sticky="w", pady=(0, 10))
    url_entry = ttk.Entry(frame, textvariable=url_var, width=50)
    url_entry.grid(row=0, column=1, columnspan=2, sticky="ew", pady=(0, 10))

    ttk.Label(frame, text="Pasta de destino:").grid(row=1, column=0, sticky="w", pady=(0, 10))
    folder_entry = ttk.Entry(frame, textvariable=folder_var, width=38)
    folder_entry.grid(row=1, column=1, sticky="ew", pady=(0, 10), padx=(0, 6))
    choose_btn = ttk.Button(frame, text="Pasta...", command=lambda: on_choose_folder())
    choose_btn.grid(row=1, column=2, pady=(0, 10))

    ttk.Label(frame, text="Qualidade:").grid(row=2, column=0, sticky="w", pady=(0, 10))
    quality_combo = ttk.Combobox(
        frame,
        textvariable=quality_var,
        values=("best", "1080p", "720p", "480p"),
        state="readonly",
        width=16,
    )
    quality_combo.grid(row=2, column=1, sticky="w", pady=(0, 10))

    audio_check = ttk.Checkbutton(frame, text="Baixar apenas áudio", variable=audio_only_var)
    audio_check.grid(row=2, column=2, sticky="w", pady=(0, 10))

    download_btn = ttk.Button(frame, text="Iniciar Download", command=lambda: on_download())
    download_btn.grid(row=3, column=1, sticky="w", pady=(4, 12))

    progress_bar = ttk.Progressbar(frame, mode="indeterminate", length=520)
    progress_bar.grid(row=4, column=0, columnspan=3, sticky="ew", pady=(0, 8))

    ttk.Label(frame, textvariable=status_var, wraplength=520).grid(
        row=5, column=0, columnspan=3, sticky="w"
    )

    def set_controls_state(enabled: bool) -> None:
        state = "normal" if enabled else "disabled"
        combo_state = "readonly" if enabled else "disabled"
        url_entry.configure(state=state)
        folder_entry.configure(state=state)
        choose_btn.configure(state=state)
        quality_combo.configure(state=combo_state)
        audio_check.configure(state=state)
        download_btn.configure(state=state)
        if enabled:
            progress_bar.stop()
        else:
            progress_bar.start(12)

    def on_choose_folder() -> None:
        selected = filedialog.askdirectory(initialdir=folder_var.get() or str(CURRENT_DIR))
        if selected:
            folder_var.set(selected)

    def handle_progress(data: dict) -> None:
        message = format_progress_text(data)
        root.after(0, lambda msg=message: status_var.set(msg))

    def worker_download(url: str, folder: str, audio_only: bool, quality: str) -> None:
        try:
            saved_path = download_media(
                url=url,
                output_dir=folder,
                audio_only=audio_only,
                quality=quality,
                progress_hook=handle_progress,
            )
            root.after(0, lambda: status_var.set(f"Concluído em: {saved_path}"))
            root.after(0, lambda: set_controls_state(True))
            root.after(0, lambda: messagebox.showinfo("Sucesso", f"Download concluído em:\n{saved_path}"))
        except Exception as err:
            err_msg = str(err)
            root.after(0, lambda: status_var.set("Erro durante o download."))
            root.after(0, lambda: set_controls_state(True))
            root.after(0, lambda msg=err_msg: messagebox.showerror("Erro", msg))

    def on_download() -> None:
        url = url_var.get().strip()
        folder = folder_var.get().strip() or str(CURRENT_DIR / "downloads")
        audio_only = audio_only_var.get()
        quality = quality_var.get()

        if not is_valid_youtube_url(url):
            messagebox.showwarning("URL inválida", "Digite um link válido de vídeo do YouTube.")
            return

        status_var.set("Preparando download...")
        set_controls_state(False)

        thread = threading.Thread(
            target=worker_download,
            args=(url, folder, audio_only, quality),
            daemon=True,
        )
        thread.start()

    return root


def main() -> None:
    """Inicia a aplicação gráfica."""
    app = create_main_window()
    app.mainloop()


if __name__ == "__main__":
    main()