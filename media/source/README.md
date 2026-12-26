# How the videos and pictures are made

The scripts open the real lessons in Chrome, move the controls frame by frame and record the result. If a lesson changes, run them again.

You need Node.js, Python 3 with `playwright` and `numpy`, Google Chrome and ffmpeg.

```
npm install                   # fonts
python3 cards.py              # end cards and pictures
python3 film.py still         # test stills of every scene
python3 film.py go            # films every scene, several minutes
python3 music.py              # backing track
bash join.sh                  # joins the three videos
```

Everything is written to `out/`. Copy what you want to keep into `media/`. The scenes and their headlines are in `scenes.py`.
