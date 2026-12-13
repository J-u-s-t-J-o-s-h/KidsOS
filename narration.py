"""Rebuild the offline narration with Kokoro 0.9.4, af_heart and ffmpeg."""
import base64
import json
import subprocess
from pathlib import Path

import numpy as np
from kokoro import KPipeline

lines = dict(
    home="Let's explore! Tap where you want to go.",
    choose="Who would you like to be?",
    duck="Duck!", fox="Fox!", crab="Crab!", fish="Fish!", turtle="Turtle!", whale="Whale!",
    one="One!", two="Two!", three="Three!", yay="You did it!",
    draw="What shall we draw?", paint="Pick a color!",
    match="Can you find two that match?",
    garden="Let's grow some flowers! Tap a seed.",
    gallery="Here are your pictures!", saved="All saved!",
    pond="Let's feed the ducks!", train="All aboard!",
    ocean="Pick a sea friend to color!",
)
if __name__ == "__main__":
    pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    clips = {}
    for key, text in lines.items():
        samples = np.concatenate([r.audio.cpu().numpy() for r in pipe(text, voice="af_heart", speed=0.94)])
        assert np.isfinite(samples).all() and np.max(abs(samples)) > 0.01
        audio = subprocess.run([
            "ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", "24000", "-ac", "1",
            "-i", "pipe:0", "-af", "loudnorm=I=-18:TP=-2:LRA=7", "-ar", "24000",
            "-b:a", "64k", "-f", "mp3", "pipe:1"
        ], input=samples.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True).stdout
        assert len(audio) > 1500
        print(key, round(len(samples)/24000, 2), flush=True)
        clips[key] = base64.b64encode(audio).decode()
    Path(__file__).with_name("clips.json").write_text(json.dumps(clips, indent=1) + "\n")
