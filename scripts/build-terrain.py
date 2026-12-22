"""Rebuild the checked-in 0.5° Moon and Mars grids from verified NASA inputs.

Usage: python3 scripts/build-terrain.py MOON_TIFF MARS_IMG
Needs ImageMagick to unpack the unmodified unsigned grayscale TIFF.
"""
import hashlib
import pathlib
import struct
import subprocess
import sys

base = pathlib.Path(__file__).resolve().parents[1]
width, height = 1440, 720
moon, mars = map(pathlib.Path, sys.argv[1:])
for path, expected in (
    (moon, 'e6668bec27fc9b8fbb02d198c7ddfb08eedeeb790167b494f95e6b34201da05e'),
    (mars, '25f16fb7aaf857898dcf98bc4f841341a24f8b9f7e98453ca083bc45d897ca2c'),
):
    assert hashlib.sha256(path.read_bytes()).hexdigest() == expected, path

image = subprocess.check_output(['magick',str(moon),'-depth','16','-endian','MSB','gray:-'])
lunar = struct.unpack(f'>{width*height}H',image)
martian = struct.unpack(f'>{width*height}h',mars.read_bytes())
assert min(lunar) == 2243 and max(lunar) == 41008 # Check raw sample conversion.
assert min(martian) == -8068 and max(martian) == 21134
for name, values, shift, scale, zero in (
    ('moon', lunar, 0, .5, 20_000),
    ('mars', martian, width//2, 1, 0),
):
    grid = []
    for y in range(0,height,2):
        for x in range(0,width,2):
            j=(x+shift)%width # Map centred on 0°; both grids use east longitude.
            avg=sum(values[(y+dy)*width+j+dx] for dy in range(2) for dx in range(2))/4
            grid.append(round((avg-zero)*scale))
    (base/'public'/'terrain'/f'{name}.i16').write_bytes(struct.pack(f'<{len(grid)}h',*grid))
    print(name, len(grid), min(grid), max(grid))
