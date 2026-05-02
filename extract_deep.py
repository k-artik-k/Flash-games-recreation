import struct, sys
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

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

tags = []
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
    tags.append((tag_type, tag_length, tag_data))
    if tag_type == 0: break
    pos += tag_length

char_map = {}
for tt, tl, td in tags:
    if tt in (2, 22, 32) and len(td) >= 2:
        cid = struct.unpack('<H', td[:2])[0]
        char_map[cid] = f'Shape_{cid}'
    elif tt == 39 and len(td) >= 4:
        cid = struct.unpack('<H', td[:2])[0]
        fc = struct.unpack('<H', td[2:4])[0]
        char_map[cid] = f'Sprite_{cid}({fc}f)'
    elif tt == 34 and len(td) >= 2:
        cid = struct.unpack('<H', td[:2])[0]
        char_map[cid] = f'Button_{cid}'
    elif tt == 14 and len(td) >= 2:
        cid = struct.unpack('<H', td[:2])[0]
        char_map[cid] = f'Sound_{cid}'
    elif tt in (10, 48) and len(td) >= 2:
        cid = struct.unpack('<H', td[:2])[0]
        char_map[cid] = f'Font_{cid}'
    elif tt in (11, 33) and len(td) >= 2:
        cid = struct.unpack('<H', td[:2])[0]
        char_map[cid] = f'Text_{cid}'
    elif tt == 37 and len(td) >= 2:
        cid = struct.unpack('<H', td[:2])[0]
        char_map[cid] = f'EditText_{cid}'
    elif tt == 46 and len(td) >= 2:
        cid = struct.unpack('<H', td[:2])[0]
        char_map[cid] = f'MorphShape_{cid}'

# Extract ALL named instances across the whole timeline
print("=== ALL Named Instances ===")
frame = 0
for tt, tl, td in tags:
    if tt == 1:
        frame += 1
    elif tt == 26 and len(td) >= 3:
        flags = td[0]
        depth = struct.unpack('<H', td[1:3])[0]
        p = 3
        has_char = flags & 0x02
        has_name = flags & 0x20
        char_id = None
        if has_char:
            char_id = struct.unpack('<H', td[p:p+2])[0]
            p += 2
        if has_name:
            # skip matrix if present
            if flags & 0x04:
                # parse matrix to skip it
                bits = ''
                for b in td[p:p+20]:
                    bits += format(b, '08b')
                bp = 0
                hs = int(bits[bp],2); bp+=1
                if hs:
                    nb=int(bits[bp:bp+5],2); bp+=5; bp+=nb*2
                hr = int(bits[bp],2); bp+=1
                if hr:
                    nb=int(bits[bp:bp+5],2); bp+=5; bp+=nb*2
                nb=int(bits[bp:bp+5],2); bp+=5; bp+=nb*2
                p += (bp+7)//8
            # skip color transform if present
            if flags & 0x08:
                bits = ''
                for b in td[p:p+20]:
                    bits += format(b, '08b')
                bp = 0
                ha = int(bits[bp],2); bp+=1
                hm = int(bits[bp],2); bp+=1
                nb = int(bits[bp:bp+4],2); bp+=4
                if hm: bp += nb*4
                if ha: bp += nb*4
                p += (bp+7)//8
            # skip ratio
            if flags & 0x10:
                p += 2
            # now read name
            end = td.find(b'\x00', p)
            if end != -1:
                name = td[p:end].decode('ascii', errors='replace')
                cname = char_map.get(char_id, f'ID_{char_id}') if char_id else '?'
                print(f'  Frame {frame}: "{name}" = {cname} depth={depth}')
