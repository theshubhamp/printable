// Add a record per design. Files live under models/<id>/.
const models = [{
  id: 'basket-mount',
  title: 'Basket wall mount',
  category: 'Replacement part',
  summary: 'A threaded plug base and twist cap for a wall-mounted storage basket.',
  story: 'The stud on my basket mount snapped. I measured the broken piece, then realized it was shorter than the bracket it had to pass through. I made the new stud long enough to reach 8 mm into the cap and kept the round back plate just 1 mm thick.',
  target: 'A basket with 8 mm mounting holes and 12.5 mm thick brackets.',
  print: 'Print two matching sets in PETG, with the studs and cap ribs facing up. The base needs separate adhesive. This prototype hasn’t been load-tested.',
  specs: [['Base Ø', '65 mm'], ['Cap Ø', '36.5 mm'], ['Material', 'PETG']],
  parts: [
    {file: 'Wall_base_1mm_v4.stl', label: 'Base STL'},
    // Flip the cap and align the 2 mm pitch threads across the 12.5 mm bracket.
    {file: 'Twist_cap_v3.stl', label: 'Cap STL', position: [48,30,0],
      fitted: {position: [0,0,27.1], rotation: [Math.PI,0,0.15*Math.PI,'ZYX']}}
  ],
  view: {color: 0x995cd8, rotation: [-0.726,0,0], center: [15,9,5], radius: 52,
    toggle: ['Fit cap','Remove cap']},
  poster: 'render.webp',
  photos: [
    ['basket.webp', 'Basket and mounting holes'],
    ['base.webp', 'Original base and broken stud'],
    ['ribs.webp', 'Inside the twist cap'],
    ['face.webp', 'Smooth outer face']
  ]
}, {
  id: 'shredder-gear',
  title: 'Shredder gear',
  category: 'Replacement part',
  summary: 'A 33-tooth replacement gear for my Amazon Basics paper shredder.',
  story: 'My shredder stopped working when the teeth on this gear wore down. I traced the teeth that were still intact and repeated that shape all the way around. The tricky bit was the star in the middle. I printed just the hub to test the fit, and an extra 0.5 mm did the trick.',
  target: 'Amazon Basics AB-PS-10CO paper shredder',
  specs: [['Diameter', '54.4 mm'], ['Thickness', '10.41 mm'], ['Material', 'PETG']],
  parts: [{file: 'Gear-33T-0.5mm.stl', label: 'Download STL'}],
  poster: 'render.webp',
  photos: [
    ['assembly.webp', 'Measuring the original gear'],
    ['socket.webp', 'Worn teeth and star socket'],
    ['bore.webp', 'Reverse side of the original'],
    ['label.webp', 'Shredder model number']
  ]
}, {
  id: 'fridge-divider',
  title: 'Universal fridge divider',
  category: 'Kitchen storage',
  summary: 'A one-piece divider that clips onto the 4 mm rim of all three door bins in my fridge.',
  story: 'My fridge door has three different bin heights, but the bins are all the same depth. I made one short divider I could move between them. The first clip felt loose, so I made it wider and tightened the grip. I took 3 mm off the back, too, because the first print pushed the bin out slightly.',
  target: 'Samsung RT45HG6A22SLHL door bins, 135 mm deep with a 4 mm rim.',
  print: 'I used transparent PETG. The reinforced clip and panel print together as one piece, flat on the bed.',
  specs: [['Height', '40 mm'], ['Reach', '131 mm'], ['Material', 'PETG']],
  parts: [{file: 'Fixed_40H_131D.stl', label: 'Download STL'}],
  view: {color: 0x5078db, rotation: [0.6354,0.1776,-0.58425], radius: 64},
  poster: 'render.webp',
  sourceTitle: 'Design details',
  photos: [
    ['study.webp', 'Earlier one-piece sizes'],
    ['clip.webp', 'Integrated rim clip'],
    ['profile.webp', 'Reinforced edges'],
    ['flat.webp', 'Print orientation']
  ]
}, {
  id: 'esp32-tank-sensor',
  title: 'ESP32 tank sensor case',
  category: 'Electronics enclosure',
  summary: 'A screwless case with a sliding lid for the board that monitors my water tank.',
  story: 'I wanted to check the water level in Home Assistant and keep the electronics tucked away. The antenna was longer than the board, so I made the case tall enough to stick it to the inside of the lid. The board slides onto two rails, and the sensor wires come out through the little teardrop on top.',
  target: 'Seeed Studio XIAO ESP32-S3',
  project: 'https://github.com/theshubhamp/esp32-tank-sensor',
  print: 'Print both parts as supplied, at 100% scale with no supports. I designed the friction fit for a 0.4 mm nozzle and 0.2 mm layers.',
  specs: [['Length', '28.8 mm'], ['Width', '25.8 mm'], ['Height', '46.4 mm']],
  parts: [
    {file: 'case_body.stl', label: 'Body STL'},
    // Undo the flat print orientation from case.py, then slide along +Y.
    {file: 'case_lid.stl', label: 'Lid STL', rotation: [0,Math.PI/2,0], position: [12.5,29,44.68], fitted: {position: [12.5,0,44.68]}}
  ],
  view: {color: 0x139ca1, rotation: [-1.13,0,-0.995], center: [3,13,23.2], radius: 36, toggle: ['Close lid','Open lid']},
  poster: 'render.webp',
  sourceTitle: 'CAD views and wiring',
  photos: [
    ['case_iso.png', 'Case body'],
    ['case_open_end.png', 'Board rails and USB-C opening'],
    ['case_cover.png', 'Sliding lid'],
    ['circuit.png', 'Tank sensor wiring']
  ]
}];
