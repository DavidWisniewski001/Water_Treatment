set -e; cd "$(dirname "$0")/out"
E="-c:v libx264 -crf 18 -preset veryfast -threads 2 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
Q="scale=out_range=tv:out_color_matrix=bt709,format=yuv420p"
ease="pow(1-min(t/0.5,1),3)"
ffmpeg -y -loglevel error -f lavfi -i "color=0x0a4f63:s=1920x1080:r=30:d=4.8" -loop 1 -framerate 30 -t 4.8 -i end.png -filter_complex "[0][1]overlay=x='1920*$ease':y=0:shortest=1:format=rgb,$Q" -frames:v 144 $E t.mp4 && mv t.mp4 end.mp4
for p in "end_i 0xf4b93a" "end_c 0x0a4f63"; do set -- $p; ffmpeg -y -loglevel error -f lavfi -i "color=$2:s=1920x1080:r=30:d=4.8" -loop 1 -framerate 30 -t 4.8 -i $1.png -filter_complex "[1]format=rgba,fade=in:st=0:d=0.4:alpha=1[a];[0][a]overlay=x='110*$ease':y=0:shortest=1:format=rgb,$Q" -frames:v 144 $E t.mp4; mv t.mp4 $1.mp4; done
j(){ o=$1; m=$2; shift 2; rm -f l.txt; for x in "$@"; do echo "file '$x.mp4'" >> l.txt; done
 ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -c copy v.mp4
 ffmpeg -y -loglevel error -i v.mp4 -i ../$m -map 0:v -map 1:a -c:v copy -af loudnorm=I=-18:TP=-2:LRA=9 -ar 48000 -c:a aac -b:a 160k -movflags +faststart $o.mp4
 ffprobe -v error -show_entries format=duration,size:stream=codec_name,nb_frames,r_frame_rate -of compact $o.mp4; }
j water-treatment-overview m_all.wav i_run i_pick i_plant c_heap c_cell c_plant c_lang end
j ion-exchange m_ion.wav i_run i_pick i_blend i_plant i_lang end_i
j copper-leaching m_cu.wav c_heap0 c_bio c_cell c_plant c_lang end_c
