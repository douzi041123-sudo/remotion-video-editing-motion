import {Config} from '@remotion/cli/config';

// Several tabs rendering full-screen SVG filters at once can make Chrome return
// corrupted (tiled) screenshots, which show up as single-frame flashes. Keep it at 1.
Config.setConcurrency(1);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
