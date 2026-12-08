#!/bin/bash
# Build the demo video from the verified screenshots + burned-in captions.
# No narration track in this build: the narration script
# (narration-script.md) is timed to these segment lengths, so a voiced
# re-record just swaps the silent segments for narrated ones (the
# chunk*.txt files are the TTS inputs, one per segment).
# Segment lengths assume ~160 wpm spoken narration.
set -e
V=~/workspace/coingecko-track2/trading/video
S=~/workspace/coingecko-track2/trading/assets/screenshots
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
cd "$V"

# captions (one file per segment, avoids drawtext escaping)
printf '%s' "TailSize — position sizing + backtesting for long-tail Solana tokens" > cap1.txt
printf '%s' "BONK: safety 79 · size \$996.65 · loss at the stop = exactly the \$100 risk budget" > cap2.txt
printf '%s' "AVA: safety 41 → quarter size \$78.62 · strategy slightly worse than holding — printed anyway" > cap3.txt
printf '%s' "USDC: volatility gate → 0 trades · size capped at \$2,500 · anchors 79 / 66 / 76" > cap4.txt
printf '%s' "One fixed formula · one fixed strategy · fees + slippage on every trade" > cap5.txt

# seg <img> <dur> <panrange> <capfile> <out>
seg() {
  ffmpeg -y -v error -loop 1 -framerate 30 -t "$2" -i "$1" -filter_complex \
    "[0:v]scale=1280:-2,crop=1280:720:0:'$3*t/$2',drawtext=fontfile=$FONT:textfile=$4:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=14:x=(w-text_w)/2:y=h-66[v]" \
    -map "[v]" -t "$2" -c:v libx264 -pix_fmt yuv420p -crf 20 "$5"
  echo "built $5"
}
seg "$S/01-overview.png"   26 0   cap1.txt seg1.mp4
seg "$S/02-sizer-bonk.png" 27 220 cap2.txt seg2.mp4
seg "$S/03-backtest-ava.png" 20 220 cap3.txt seg3.mp4
seg "$S/04-plan-usdc.png"  17 220 cap4.txt seg4.mp4
seg "$S/01-overview.png"   24 0   cap5.txt seg5.mp4
printf "file '%s'\n" seg1.mp4 seg2.mp4 seg3.mp4 seg4.mp4 seg5.mp4 > concat.txt
ffmpeg -y -v error -f concat -safe 0 -i concat.txt -c:v libx264 -pix_fmt yuv420p -crf 20 tailsize-demo.mp4
echo "final:"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_type,codec_name,width,height -of default=noprint_wrappers=1 tailsize-demo.mp4
