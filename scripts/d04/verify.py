"""Decodifica os dois arquivos finais, valida as faixas e extrai uma capa comum."""
from pathlib import Path
import json
import subprocess

folder = Path(__file__).resolve().parents[2] / "steam-store-kit/trailer"

def verify(lang):
    path = folder / f"python-quest-d04-{lang}.mp4"
    info = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_streams", "-of", "json", str(path),
    ]))
    video, audio = info["streams"]
    assert (video["width"], video["height"], video["pix_fmt"]) == (1920, 1080, "yuv420p")
    assert (video["codec_name"], video["r_frame_rate"]) == ("h264", "30/1")
    assert int(video["nb_frames"]) == 1260 and int(video["bit_rate"]) >= 5_000_000
    assert (audio["codec_name"], audio["sample_rate"], audio["channels"]) == ("aac", "48000", 2)
    assert abs(float(video["duration"]) - float(audio["duration"])) < 1/30
    subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(path), "-f", "null", "-"], check=True)
    print(path.name, video["nb_frames"], video["duration"], video["bit_rate"], audio["bit_rate"])
    return path

if __name__=="__main__":
    verify("en")
    movie=verify("pt-br")
    # Quadro 309, antes da entrada do lettering. A cena é igual nos dois idiomas.
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-ss", "10.300", "-i", str(movie), "-frames:v", "1",
        str(folder / "python-quest-d04-thumb.png"),
    ],check=True)

