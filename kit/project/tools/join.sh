cd "$(dirname "$0")/.."; n=$(basename "$PWD"); ls renders/seg/*.mp4 | sed "s|^|file '$PWD/|;s|$|'|" > /tmp/l.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i /tmp/l.txt -i data/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 17 -preset medium -r 30 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart renders/$n.mp4
