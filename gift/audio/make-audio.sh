#!/bin/zsh
# Makes the Santa voice lines and sound effects for Gift Magic with ElevenLabs.
# The game plays these files when they exist, and falls back to built-in synth sounds when they don't.
#
# Needs:
#   - an ElevenLabs API key with Text to Speech AND Sound Effects permission
#     (read from ~/.config/elevenlabs-henry/.env as ELEVENLABS_API_KEY, or from the environment)
#   - SANTA_VOICE_ID: a Santa voice that is in your ElevenLabs "My Voices"
#     (e.g. add "Mr. Claus - The Classic Jolly Santa" from the Voice Library, then copy its ID)
#
# Usage:  SANTA_VOICE_ID=xxxx ./make-audio.sh          (all files)
#         SANTA_VOICE_ID=xxxx ./make-audio.sh santa    (voice lines only)
#         ./make-audio.sh sfx                          (sound effects only)
set -e
cd "$(dirname "$0")"
[[ -z "$ELEVENLABS_API_KEY" && -r "$HOME/.config/elevenlabs-henry/.env" ]] && { set -a; source "$HOME/.config/elevenlabs-henry/.env"; set +a; }
[[ -z "$ELEVENLABS_API_KEY" ]] && { echo "No ELEVENLABS_API_KEY found."; exit 1; }
WHAT="${1:-all}"
API=https://api.elevenlabs.io/v1

say() { # file, text
  local out="$1.mp3" body
  body=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"model_id":"eleven_multilingual_v2","voice_settings":{"stability":0.35,"similarity_boost":0.8,"style":0.55,"use_speaker_boost":True}}))' "$2")
  code=$(curl -s -o "$out" -w '%{http_code}' -X POST "$API/text-to-speech/$SANTA_VOICE_ID?output_format=mp3_44100_128" \
    -H "xi-api-key: $ELEVENLABS_API_KEY" -H 'Content-Type: application/json' -d "$body")
  [[ "$code" == 200 ]] && echo "ok   $out" || { echo "FAIL $out (HTTP $code): $(head -c 300 "$out")"; rm -f "$out"; }
}
fx() { # file, seconds, prompt
  local out="$1.mp3" body
  body=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[2],"duration_seconds":float(sys.argv[1]),"prompt_influence":0.5}))' "$2" "$3")
  code=$(curl -s -o "$out" -w '%{http_code}' -X POST "$API/sound-generation?output_format=mp3_44100_128" \
    -H "xi-api-key: $ELEVENLABS_API_KEY" -H 'Content-Type: application/json' -d "$body")
  [[ "$code" == 200 ]] && echo "ok   $out" || { echo "FAIL $out (HTTP $code): $(head -c 300 "$out")"; rm -f "$out"; }
}

if [[ "$WHAT" == all || "$WHAT" == santa ]]; then
  [[ -z "$SANTA_VOICE_ID" ]] && { echo "Set SANTA_VOICE_ID to a Santa voice in your ElevenLabs library."; exit 1; }
  say santa_hello  "Ho ho ho! Merry Christmas! A present is waiting just for you!"
  say santa_hoho   "Ho ho ho!"
  say santa_found  "Ho ho ho! Look what you found!"
  say santa_secret "Oh ho ho ho! A secret treasure! You are very lucky indeed!"
fi
if [[ "$WHAT" == all || "$WHAT" == sfx ]]; then
  fx jingle    2.5 "Bright festive sleigh bells jingle shaking, Christmas magic, short and cheerful"
  fx appear    2.0 "Magical gift box appearing out of thin air, shimmering sparkle whoosh with soft twinkling chimes"
  fx shake     1.2 "Wrapped cardboard gift box being shaken, something rattling inside with tiny jingle bells, two quick shakes"
  fx snap      1.8 "Satin ribbon pulled tight then snapping loose, wrapping paper tearing open and a box lid popping off"
  fx platform  1.6 "Glowing magic pedestal materializing, deep soft whoosh with a warm crystal hum"
  fx twirl     3.0 "Magical swirling vortex rising, wind whoosh building up with ascending glittering chimes and harp glissando"
  fx reveal    2.2 "Prize reveal, bright magical sparkle burst with a celebratory bell chime and shimmering glitter tail"
  fx legendary 3.5 "Legendary treasure reveal, short triumphant orchestral fanfare with choir and sparkling bells, Christmas luxury"
fi

# list the files that exist, so the game only loads those
python3 -c 'import glob,json,os; print(json.dumps(sorted(os.path.splitext(f)[0] for f in glob.glob("*.mp3"))))' > manifest.json
echo "manifest: $(cat manifest.json)"
