import struct

with open('chicken_ator_main.swf', 'rb') as f:
    data = f.read()

def parse_rect_at(data, pos):
    first_byte = data[pos]
    nbits = (first_byte >> 3) & 0x1F
    total_bits = 5 + nbits * 4
    total_bytes = (total_bits + 7) // 8
    return pos + total_bytes

pos = 8
pos = parse_rect_at(data, pos)
pos += 4

tag_info = []
while pos < len(data):
    if pos + 2 > len(data): break
    tcl = struct.unpack('<H', data[pos:pos+2])[0]
    pos += 2
    tag_type = tcl >> 6
    tag_length = tcl & 0x3F
    if tag_length == 0x3F:
        tag_length = struct.unpack('<I', data[pos:pos+4])[0]
        pos += 4
    tag_data = data[pos:pos+tag_length]
    tag_info.append((tag_type, tag_length, tag_data))
    if tag_type == 0: break
    pos += tag_length

for tt, tl, td in tag_info:
    if tt == 9 and len(td) >= 3:
        r, g, b = td[0], td[1], td[2]
        print(f'Background color: rgb({r},{g},{b}) = #{r:02x}{g:02x}{b:02x}')

for tt, tl, td in tag_info:
    if tt == 13 and len(td) > 4:
        font_id = struct.unpack('<H', td[:2])[0]
        name_len = td[2]
        font_name = td[3:3+name_len].decode('ascii', errors='replace')
        print(f'Font {font_id}: "{font_name}"')

for tt, tl, td in tag_info:
    if tt == 37 and len(td) > 4:
        et_id = struct.unpack('<H', td[:2])[0]
        strings = []
        i = 4
        current = []
        while i < len(td):
            if td[i] == 0:
                if current:
                    strings.append(''.join(current))
                    current = []
            elif 32 <= td[i] < 127:
                current.append(chr(td[i]))
            i += 1
        for s in strings:
            if len(s) > 1:
                print(f'EditText {et_id}: var="{s}"')

# Extract shape fill colors
print('\n=== Shape fill colors ===')
shape_colors = set()
for tt, tl, td in tag_info:
    if tt in (2, 22, 32) and len(td) > 6:
        shape_id = struct.unpack('<H', td[:2])[0]
        # Scan for RGB patterns in shape data
        for i in range(2, len(td)-2):
            r, g, b = td[i], td[i+1], td[i+2]
            if (r, g, b) != (0, 0, 0) and (r, g, b) != (255, 255, 255):
                color = f'#{r:02x}{g:02x}{b:02x}'
                if color not in shape_colors:
                    shape_colors.add(color)
                    if len(shape_colors) <= 40:
                        print(f'  Shape {shape_id}: fill {color} rgb({r},{g},{b})')

print(f'\nTotal unique colors found: {len(shape_colors)}')

# Analyze button actions
print('\n=== Button actions ===')
for tt, tl, td in tag_info:
    if tt == 34 and len(td) > 6:
        btn_id = struct.unpack('<H', td[:2])[0]
        # Search for action data in button
        readable = []
        for i in range(len(td)):
            if 32 <= td[i] < 127:
                readable.append(chr(td[i]))
            elif readable:
                s = ''.join(readable)
                if len(s) > 2:
                    print(f'  Button {btn_id}: "{s}"')
                readable = []
