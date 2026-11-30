<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$directory = __DIR__ . '/photos';
$extensions = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'];
$photos = [];

try {
    $files = new FilesystemIterator($directory);
} catch (UnexpectedValueException $error) {
    http_response_code(503);
    echo '{"error":"Gallery folder is unavailable."}';
    exit;
}

foreach ($files as $file) {
    $name = $file->getFilename();
    if ($name[0] === '.' || $file->isLink() || !$file->isFile()
        || !in_array(strtolower($file->getExtension()), $extensions, true)
        || preg_match('//u', $name) !== 1) {
        continue;
    }

    $info = @stat($file->getPathname());
    if ($info === false || $info['size'] === 0) {
        continue;
    }

    $photos[] = [
        'name' => $name,
        'modified' => $info['mtime'],
        'version' => $info['mtime'] . '-' . $info['size'],
    ];
}

usort($photos, function (array $first, array $second): int {
    return ($second['modified'] <=> $first['modified'])
        ?: strcasecmp($first['name'], $second['name'])
        ?: strcmp($first['name'], $second['name']);
});

foreach ($photos as $index => $photo) {
    unset($photos[$index]['modified']);
}

echo json_encode($photos, JSON_UNESCAPED_UNICODE);
