// Add a record per design. Files live under models/<id>/.
const models = [{
  id: 'shredder-gear',
  title: 'Shredder gear',
  category: 'Replacement part',
  summary: 'A 33-tooth replacement gear for my Amazon Basics paper shredder.',
  story: 'My shredder stopped working when the teeth on this gear wore down. I traced the teeth that were still intact and repeated that shape all the way around. The tricky bit was the star in the middle. I printed just the hub to test the fit, and an extra 0.5 mm did the trick.',
  target: 'Amazon Basics AB-PS-10CO paper shredder',
  specs: [['Diameter', '54.4 mm'], ['Thickness', '10.41 mm'], ['Material', 'PETG']],
  file: 'Gear-33T-0.5mm.stl',
  poster: 'render.webp',
  photos: [
    ['assembly.webp', 'Measuring the original gear'],
    ['socket.webp', 'Worn teeth and star socket'],
    ['bore.webp', 'Reverse side of the original'],
    ['label.webp', 'Shredder model number']
  ]
}];
