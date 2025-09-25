import json
import os

script_dir = os.path.dirname(os.path.abspath(__file__))

input_file = os.path.join(script_dir, '..', 'logs', 'logs.json')
output_file = os.path.join(script_dir, '..', 'logs', 'logs_third.json')

with open(input_file, 'r') as file:
    data = json.load(file)

third_values = []
for entry in data.get('entries', []):
    if 'third' in entry:
        third_values.append(entry['third'])

with open(output_file, 'w') as file:
    for key in third_values:
        file.write(key + '\n')
