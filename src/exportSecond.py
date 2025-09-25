import json
import os

script_dir = os.path.dirname(os.path.abspath(__file__))

input_file = os.path.join(script_dir, '..', 'logs', 'logs.json')
output_file = os.path.join(script_dir, '..', 'logs', 'logs_second.json')

with open(input_file, 'r') as file:
    data = json.load(file)

second_values = []
for entry in data.get('entries', []):
    if 'second' in entry:
        second_values.append(entry['second'])

with open(output_file, 'w') as file:
    for key in second_values:
        file.write(key + '\n')
