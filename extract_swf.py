"""SWF Asset Extractor - Extract ActionScript, sounds, and shapes from Flash 4 SWF"""
import struct, os, json

def read_swf(path):
    with open(path, 'rb') as f:
        return f.read()

def parse_rect(data, pos):
    first_byte = data[pos]
    nbits = (first_byte >> 3) & 0x1F
    total_bits = 5 + nbits * 4
    total_bytes = (total_bits + 7) // 8
    return pos + total_bytes

def parse_tags(data):
    pos = 8  # skip header
    pos = parse_rect(data, pos)
    pos += 4  # frame rate + frame count
    
    tags = []
    while pos < len(data):
        if pos + 2 > len(data): break
        tag_code_and_length = struct.unpack('<H', data[pos:pos+2])[0]
        pos += 2
        tag_type = tag_code_and_length >> 6
        tag_length = tag_code_and_length & 0x3F
        if tag_length == 0x3F:
            tag_length = struct.unpack('<I', data[pos:pos+4])[0]
            pos += 4
        tag_data = data[pos:pos+tag_length]
        tags.append((tag_type, tag_length, tag_data))
        if tag_type == 0: break
        pos += tag_length
    return tags

def decode_action(code):
    """Decode Flash 4 action bytecodes to readable form"""
    names = {
        0x00: 'End', 0x04: 'NextFrame', 0x05: 'PreviousFrame',
        0x06: 'Play', 0x07: 'Stop', 0x08: 'ToggleQuality',
        0x09: 'StopSounds', 0x0A: 'Add', 0x0B: 'Subtract',
        0x0C: 'Multiply', 0x0D: 'Divide', 0x0E: 'Equals',
        0x0F: 'Less', 0x10: 'And', 0x11: 'Or', 0x12: 'Not',
        0x13: 'StringEquals', 0x14: 'StringLength', 0x15: 'StringExtract',
        0x17: 'Pop', 0x18: 'ToInteger', 0x1C: 'GetVariable',
        0x1D: 'SetVariable', 0x20: 'SetTarget2', 0x21: 'StringAdd',
        0x22: 'GetProperty', 0x23: 'SetProperty', 0x24: 'CloneSprite',
        0x25: 'RemoveSprite', 0x26: 'Trace', 0x27: 'StartDrag',
        0x28: 'EndDrag', 0x29: 'StringLess', 0x30: 'RandomNumber',
        0x31: 'MBStringLength', 0x32: 'CharToAscii', 0x33: 'AsciiToChar',
        0x34: 'GetTime', 0x36: 'MBStringExtract', 0x37: 'MBCharToAscii',
        0x38: 'MBAsciiToChar',
        0x81: 'GotoFrame', 0x83: 'GetURL', 0x87: 'StoreRegister',
        0x88: 'ConstantPool', 0x8A: 'WaitForFrame', 0x8B: 'SetTarget',
        0x8C: 'GoToLabel', 0x8D: 'WaitForFrame2',
        0x96: 'Push', 0x99: 'Jump', 0x9A: 'GetURL2',
        0x9D: 'If', 0x9E: 'Call', 0x9F: 'GotoFrame2'
    }
    return names.get(code, f'Unknown_0x{code:02X}')

def disassemble_actions(action_data):
    """Disassemble Flash 4 ActionScript bytecode"""
    lines = []
    pos = 0
    while pos < len(action_data):
        opcode = action_data[pos]
        pos += 1
        if opcode == 0: break
        
        if opcode >= 0x80:
            if pos + 2 > len(action_data): break
            length = struct.unpack('<H', action_data[pos:pos+2])[0]
            pos += 2
            op_data = action_data[pos:pos+length]
            pos += length
            
            name = decode_action(opcode)
            if opcode == 0x96:  # Push
                values = parse_push(op_data)
                lines.append(f'  Push {values}')
            elif opcode == 0x81:  # GotoFrame
                frame = struct.unpack('<H', op_data[:2])[0]
                lines.append(f'  GotoFrame {frame}')
            elif opcode == 0x8B:  # SetTarget
                target = op_data[:-1].decode('ascii', errors='replace') if op_data else ''
                lines.append(f'  SetTarget "{target}"')
            elif opcode == 0x8C:  # GoToLabel
                label = op_data[:-1].decode('ascii', errors='replace') if op_data else ''
                lines.append(f'  GoToLabel "{label}"')
            elif opcode == 0x83:  # GetURL
                parts = op_data.split(b'\x00')
                url = parts[0].decode('ascii', errors='replace') if len(parts) > 0 else ''
                target = parts[1].decode('ascii', errors='replace') if len(parts) > 1 else ''
                lines.append(f'  GetURL "{url}" target="{target}"')
            elif opcode == 0x99:  # Jump
                offset = struct.unpack('<h', op_data[:2])[0]
                lines.append(f'  Jump {offset}')
            elif opcode == 0x9D:  # If
                offset = struct.unpack('<h', op_data[:2])[0]
                lines.append(f'  If {offset}')
            elif opcode == 0x88:  # ConstantPool
                count = struct.unpack('<H', op_data[:2])[0]
                constants = []
                p = 2
                for _ in range(count):
                    end = op_data.find(b'\x00', p)
                    if end == -1: break
                    constants.append(op_data[p:end].decode('ascii', errors='replace'))
                    p = end + 1
                lines.append(f'  ConstantPool [{", ".join(constants)}]')
            else:
                lines.append(f'  {name} (data: {op_data[:20].hex()})')
        else:
            name = decode_action(opcode)
            lines.append(f'  {name}')
    return lines

def parse_push(data):
    values = []
    pos = 0
    while pos < len(data):
        ptype = data[pos]
        pos += 1
        if ptype == 0:  # String
            end = data.find(b'\x00', pos)
            if end == -1: break
            values.append(f'"{data[pos:end].decode("ascii", errors="replace")}"')
            pos = end + 1
        elif ptype == 1:  # Float
            val = struct.unpack('<f', data[pos:pos+4])[0]
            values.append(str(val))
            pos += 4
        elif ptype == 4:  # Register
            values.append(f'reg{data[pos]}')
            pos += 1
        elif ptype == 5:  # Boolean
            values.append('true' if data[pos] else 'false')
            pos += 1
        elif ptype == 6:  # Double
            val = struct.unpack('<d', data[pos:pos+8])[0]
            values.append(str(val))
            pos += 8
        elif ptype == 7:  # Integer
            val = struct.unpack('<I', data[pos:pos+4])[0]
            values.append(str(val))
            pos += 4
        elif ptype == 8:  # Constant8
            values.append(f'const[{data[pos]}]')
            pos += 1
        elif ptype == 9:  # Constant16
            val = struct.unpack('<H', data[pos:pos+2])[0]
            values.append(f'const[{val}]')
            pos += 2
        else:
            values.append(f'type{ptype}')
            break
    return ', '.join(values)

def extract_sounds(tags, outdir):
    """Extract DefineSound tags"""
    os.makedirs(outdir, exist_ok=True)
    sounds = []
    for tag_type, tag_len, tag_data in tags:
        if tag_type == 14 and len(tag_data) >= 7:  # DefineSound
            sound_id = struct.unpack('<H', tag_data[:2])[0]
            flags = tag_data[2]
            codec = (flags >> 4) & 0x0F
            rate = (flags >> 2) & 0x03
            size = (flags >> 1) & 0x01
            stereo = flags & 0x01
            sample_count = struct.unpack('<I', tag_data[3:7])[0]
            sound_data = tag_data[7:]
            
            codec_names = {0:'raw', 1:'adpcm', 2:'mp3', 3:'raw_le', 6:'nellymoser', 11:'speex'}
            codec_name = codec_names.get(codec, f'codec{codec}')
            rate_vals = {0:5512, 1:11025, 2:22050, 3:44100}
            
            ext = '.mp3' if codec == 2 else '.raw'
            if codec == 2 and len(sound_data) > 2:
                # MP3 sound data has 2-byte seek offset
                sound_data = sound_data[2:]
            
            fname = f'sound_{sound_id}{ext}'
            with open(os.path.join(outdir, fname), 'wb') as f:
                f.write(sound_data)
            
            sounds.append({
                'id': sound_id, 'codec': codec_name,
                'rate': rate_vals.get(rate, 0),
                'stereo': bool(stereo), 'samples': sample_count,
                'file': fname, 'size': len(sound_data)
            })
    return sounds

def extract_strings(data):
    """Extract all readable strings from the SWF"""
    strings = set()
    i = 0
    while i < len(data):
        if 32 <= data[i] < 127:
            start = i
            while i < len(data) and 32 <= data[i] < 127:
                i += 1
            s = data[start:i].decode('ascii')
            if len(s) >= 4:
                strings.add(s)
        else:
            i += 1
    return sorted(strings)

# Main extraction
data = read_swf('chicken_ator_main.swf')
tags = parse_tags(data)

# Extract ActionScript
print("=== Extracting ActionScript ===")
os.makedirs('extracted/scripts', exist_ok=True)
action_count = 0
frame_num = 0
all_actions = []
for tag_type, tag_len, tag_data in tags:
    if tag_type == 1:  # ShowFrame
        frame_num += 1
    elif tag_type == 12:  # DoAction
        action_count += 1
        lines = disassemble_actions(tag_data)
        all_actions.append(f'\n--- Frame {frame_num}, Action #{action_count} ---')
        all_actions.extend(lines)

with open('extracted/scripts/all_actions.txt', 'w') as f:
    f.write('\n'.join(all_actions))
print(f'Extracted {action_count} action blocks')

# Extract sounds
print("\n=== Extracting Sounds ===")
sounds = extract_sounds(tags, 'extracted/sounds')
for s in sounds:
    print(f'  Sound {s["id"]}: {s["codec"]} {s["rate"]}Hz {s["file"]} ({s["size"]} bytes)')

# Extract strings
print("\n=== Extracting Key Strings ===")
strings = extract_strings(data)
game_strings = [s for s in strings if any(kw in s.lower() for kw in 
    ['score', 'game', 'level', 'chicken', 'life', 'lives', 'play', 'start',
     'over', 'high', 'hit', 'miss', 'shoot', 'gun', 'egg', 'bomb', 'menu',
     'button', 'click', 'press', 'key', 'move', 'speed', 'timer', 'time',
     'point', 'bonus', 'wave', 'round', 'health', 'dead', 'kill', 'win',
     'lose', 'sound', 'music', 'pause', 'quit', 'exit', 'restart',
     'continue', 'next', 'back', 'home', 'help', 'credit'])]
with open('extracted/game_strings.txt', 'w') as f:
    f.write('\n'.join(game_strings))
print(f'Found {len(game_strings)} game-related strings')
for s in game_strings[:50]:
    print(f'  "{s}"')

# Sprite analysis
print("\n=== Sprite Analysis ===")
sprites = []
for tag_type, tag_len, tag_data in tags:
    if tag_type == 39 and len(tag_data) >= 4:  # DefineSprite
        sprite_id = struct.unpack('<H', tag_data[:2])[0]
        frame_count = struct.unpack('<H', tag_data[2:4])[0]
        sprites.append({'id': sprite_id, 'frames': frame_count})
        print(f'  Sprite {sprite_id}: {frame_count} frames')

# Button analysis
print("\n=== Button Analysis ===")
for tag_type, tag_len, tag_data in tags:
    if tag_type == 34 and len(tag_data) >= 3:  # DefineButton2
        btn_id = struct.unpack('<H', tag_data[:2])[0]
        print(f'  Button {btn_id}')

# Summary
print(f'\n=== Summary ===')
print(f'Actions: {action_count}')
print(f'Sounds: {len(sounds)}')
print(f'Sprites: {len(sprites)}')
print(f'Game strings: {len(game_strings)}')

# Save full analysis
with open('extracted/analysis.json', 'w') as f:
    json.dump({
        'stage': {'width': 550, 'height': 400, 'fps': 12, 'frames': 4083},
        'sounds': sounds,
        'sprites': sprites,
        'action_count': action_count,
        'game_strings': game_strings[:100]
    }, f, indent=2)
print('\nExtraction complete! Check extracted/ directory.')
