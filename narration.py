"""Rebuild the offline narration with Kokoro 0.9.4, af_heart and ffmpeg."""
import base64
import json
import subprocess
from pathlib import Path

import numpy as np
from kokoro import KPipeline

lines = dict(
    sky="Let's fly together! Find the little ducklings.",
    across="Steer left or right to reach the duckling!",
    height="Fly up or down to reach the duckling!",
    picnic="Let's pack a picnic! Match the fruit, and count how many.",
    pick="Which fruit does our friend want?",
    count="Count the fruit. Tap the same number of dots!",
    ready="Great! Now it's your friend's turn.",
    tryfruit="Look again. Can you find the same fruit?",
    trycount="Let's count them together!",
    teamwin="Hooray! You did it together!",
    switch="Let's switch jobs!",
    home="Let's explore! Tap where you want to go.",
    choose="Who would you like to be?",
    duck="Duck!", fox="Fox!", crab="Crab!", fish="Fish!", turtle="Turtle!", whale="Whale!",
    one="One!", two="Two!", three="Three!", yay="You did it!",
    draw="What shall we draw?", paint="Pick a color!",
    match="Can you find two that match?",
    garden="Let's grow some flowers! Tap a seed.",
    gallery="Here are your pictures!", saved="All saved!",
    pond="Let's feed the ducks!", train="All aboard!",
    aquarium="Welcome to your aquarium! Tap the water to feed your friends.",
    adopt="Pick a little buddy! Choose a color and a collar.",
    adopted="Your new buddy is ready! Let's go exploring!",
    drawtips="Pick a brush, or tap a picture to start drawing!",
    fishing="Hop aboard! Tap the fishing pole to cast.",
    bite="A nibble! Reel it in!",
    friendfish="Look! You made this little friend!",
    release="Back to the sea!",
    shop="Bring me two acorns, and I'll give you six scoops of food!",
    trade="Six scoops! Let's feed our friends!",
    empty="Out of food? Let's visit the shop!",
    acorn="Walk over the golden acorns to pick them up!",
    farm="Pick a seed. Tap the dirt to plant it, then give it water!",
    harvest="Look what grew! Tap your crop to pick it.",
    water="Now tap the little sprout to water it.",
    bunny="Yum! Your bunny gave you a gold coin.",
    market="Welcome! Trade acorns for food, or sell your crops for coins.",
    garage="Pick your truck color. Let's go for a drive!",
    race="Hold the green pedal. Steer onto the golden stars for a boost!",
    finish="You made it! Great driving!",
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
