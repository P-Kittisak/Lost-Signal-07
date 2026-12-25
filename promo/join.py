# Joins the pictures and the sound. blender -b --factory-startup -P promo/join.py -- <frames folder> <sound.wav> <out.mp4> <width> <height>
import bpy, glob, os, sys
folder, sound, out, w, h = sys.argv[sys.argv.index('--') + 1:]
folder, sound, out = (os.path.abspath(p) for p in (folder, sound, out))
files = sorted(os.path.basename(p) for p in glob.glob(os.path.join(glob.escape(folder), '*.jpg')))
s = bpy.context.scene; r = s.render
s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.sequencer_colorspace_settings.name = 'sRGB'
r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = int(w), int(h), 100, 30
s.frame_start, s.frame_end = 1, len(files)
e = s.sequence_editor_create(); strips = e.strips
p = strips.new_image('film', os.path.join(folder, files[0]), 1, 1)
for f in files[1:]: p.elements.append(f)
p.frame_final_duration = len(files); p.colorspace_settings.name = 'sRGB'
strips.new_sound('sound', sound, 2, 1)
r.use_sequencer = True
if hasattr(r.image_settings, 'media_type'): r.image_settings.media_type = 'VIDEO'
r.image_settings.file_format = 'FFMPEG'
f = r.ffmpeg; f.format = 'MPEG4'; f.codec = 'H264'; f.constant_rate_factor = 'MEDIUM' if int(h) > 720 else 'LOW'; f.ffmpeg_preset = 'GOOD'; f.gopsize = 30
f.audio_codec = 'AAC'; f.audio_bitrate = 256 if int(h) > 720 else 128; f.audio_mixrate = 48000; f.audio_channels = 'STEREO'
r.filepath = out; r.use_file_extension = False
bpy.ops.render.render(animation=True); print('DONE', len(files), os.path.getsize(out))
