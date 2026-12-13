<?php
// usage: php wheelzoom.php <cars-dir> <out.png>
[$_, $dir, $out] = $argv;
$W = [
  'bmw7' => [[235,305,71],[1077,313,77]], 'bmw5' => [[240,325,76],[1088,335,81]], 'sclass' => [[247,310,71],[1087,315,76]],
  'a8' => [[240,296,71],[1044,305,76]], 'q7' => [[215,372,74],[1012,382,82]], 'gle' => [[194,405,83],[1009,412,84]], 'rx' => [[214,368,78],[983,383,80]],
];
$s = imagecreatetruecolor(1400, 800);
$i = 0;
foreach ($W as $n => $wheels) foreach ($wheels as [$x, $y, $r]) {
    $im = imagecreatefromwebp("$dir/car-$n.webp");
    // left tile: the wheel; the disc rotated by 180 degrees is blended on top: a wrong centre shows as a double image
    $size = $r * 2;
    $disc = imagecreatetruecolor($size, $size);
    imagecopy($disc, $im, 0, 0, $x - $r, $y - $r, $size, $size);
    $tile = imagecreatetruecolor(200, 200);
    imagecopyresampled($tile, $disc, 0, 0, 0, 0, 200, 200, $size, $size);
    $red = imagecolorallocate($tile, 255, 0, 0);
    imageline($tile, 85, 100, 115, 100, $red); imageline($tile, 100, 85, 100, 115, $red);
    imagecopy($s, $tile, ($i % 7) * 200, intdiv($i, 7) * 220, 0, 0, 200, 200);
    imagestring($s, 4, ($i % 7) * 200 + 4, intdiv($i, 7) * 220 + 202, "$n " . ($i % 2 ? 'front' : 'rear'), imagecolorallocate($s, 255, 255, 0));
    $i++;
}
imagepng($s, $out);
