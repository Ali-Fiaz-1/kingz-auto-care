<?php
// usage: php cars.php <download-dir> <out-dir> <preview.png>
// trims and resizes the side views, finds both wheel centres, and draws a preview to check them.
ini_set('memory_limit', '1024M');
[$_, $src, $out, $preview] = $argv;
$result = [];
$sheet = imagecreatetruecolor(1400, 7 * 520);
imagefill($sheet, 0, 0, imagecolorallocate($sheet, 150, 120, 160));
$row = 0;
foreach (['bmw7', 'bmw5', 'sclass', 'a8', 'q7', 'gle', 'rx'] as $name) {
    $im = imagecreatefromwebp("$src/side-$name.webp");
    $w = imagesx($im); $h = imagesy($im);
    $minx = $w; $miny = $h; $maxx = 0; $maxy = 0;
    for ($y = 0; $y < $h; $y += 2) for ($x = 0; $x < $w; $x += 2) {
        if (((imagecolorat($im, $x, $y) >> 24) & 127) < 90) {   // reasonably opaque
            $minx = min($minx, $x); $maxx = max($maxx, $x); $miny = min($miny, $y); $maxy = max($maxy, $y);
        }
    }
    $cw = $maxx - $minx + 2; $ch = $maxy - $miny + 2;
    $nw = 1400; $nh = (int) round($ch * $nw / $cw);
    $d = imagecreatetruecolor($nw, $nh);
    imagealphablending($d, false); imagesavealpha($d, true);
    imagefill($d, 0, 0, imagecolorallocatealpha($d, 0, 0, 0, 127));
    imagecopyresampled($d, $im, 0, 0, $minx, $miny, $nw, $nh, $cw, $ch);
    imagewebp($d, "$out/car-$name.webp", 84);

    $lum = [];
    for ($y = 0; $y < $nh; $y++) for ($x = 0; $x < $nw; $x++) {
        $c = imagecolorat($d, $x, $y);
        $lum[$y][$x] = ((($c >> 24) & 127) > 90) ? 128 : (int) (0.3 * (($c >> 16) & 255) + 0.59 * (($c >> 8) & 255) + 0.11 * ($c & 255));
    }
    $bottom = [];
    for ($x = 0; $x < $nw; $x++) {
        $bottom[$x] = 0;
        for ($y = $nh - 1; $y > 0; $y--) if (((imagecolorat($d, $x, $y) >> 24) & 127) < 40) { $bottom[$x] = $y; break; }
    }
    $trig = [];
    for ($a = 0; $a < 360; $a += 4) $trig[] = [cos(deg2rad($a)), sin(deg2rad($a))];
    $score = function (int $cx, int $cy, int $r) use ($lum, $trig) {
        $vals = [];
        foreach ($trig as [$c, $s]) {
            $ix = (int) ($cx + $c * ($r - 3)); $iy = (int) ($cy + $s * ($r - 3));
            $ox = (int) ($cx + $c * ($r + 3)); $oy = (int) ($cy + $s * ($r + 3));
            $vals[] = max(-60, min(60, ($lum[$iy][$ix] ?? 128) - ($lum[$oy][$ox] ?? 128)));
        }
        sort($vals);
        return array_sum(array_slice($vals, 9, 72)) / 72; // trimmed mean: ignore odd angles
    };
    $wheels = [];
    foreach ([[0.08, 0.40], [0.60, 0.92]] as [$from, $to]) {
        $low = 0;
        for ($x = (int) ($from * $nw); $x < $to * $nw; $x++) $low = max($low, $bottom[$x]);
        $xs = [];
        for ($x = (int) ($from * $nw); $x < $to * $nw; $x++) if ($bottom[$x] >= $low - 3) $xs[] = $x;
        $bx = (int) (($xs[0] + $xs[count($xs) - 1]) / 2);
        $best = [-999, 0, 0, 0];
        for ($cy = $low - 150; $cy <= $low - 80; $cy += 3) for ($cx = $bx - 30; $cx <= $bx + 30; $cx += 3) for ($r = 62; $r <= 118; $r += 2) {
            $s = $score($cx, $cy, $r);
            if ($s > $best[0]) $best = [$s, $cx, $cy, $r];
        }
        [, $bcx, $bcy, $br] = $best;
        for ($cy = $bcy - 3; $cy <= $bcy + 3; $cy++) for ($cx = $bcx - 3; $cx <= $bcx + 3; $cx++) for ($r = $br - 2; $r <= $br + 2; $r++) {
            $s = $score($cx, $cy, $r);
            if ($s > $best[0]) $best = [$s, $cx, $cy, $r];
        }
        $wheels[] = ['x' => $best[1], 'y' => $best[2], 'r' => $best[3], 'ground' => $low, 'score' => round($best[0], 1)];
    }
    $result[$name] = ['w' => $nw, 'h' => $nh, 'wheels' => $wheels, 'kb' => (int) (filesize("$out/car-$name.webp") / 1024)];

    $y0 = $row * 520;
    imagecopy($sheet, $d, 0, $y0, 0, 0, $nw, min($nh, 515));
    foreach ($wheels as $wh) {
        imageellipse($sheet, $wh['x'], $y0 + $wh['y'], $wh['r'] * 2, $wh['r'] * 2, imagecolorallocate($sheet, 0, 255, 0));
        imageline($sheet, $wh['x'] - 10, $y0 + $wh['y'], $wh['x'] + 10, $y0 + $wh['y'], imagecolorallocate($sheet, 255, 255, 0));
        imageline($sheet, $wh['x'], $y0 + $wh['y'] - 10, $wh['x'], $y0 + $wh['y'] + 10, imagecolorallocate($sheet, 255, 255, 0));
    }
    imagestring($sheet, 5, 600, $y0 + 4, $name, imagecolorallocate($sheet, 255, 255, 255));
    $row++;
}
imagepng($sheet, $preview);
echo json_encode($result), "\n";
