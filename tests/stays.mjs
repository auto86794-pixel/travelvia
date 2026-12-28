import {pair,hotelLink} from '../app/stays.ts'
import assert from 'node:assert/strict'
const a={city:'IST',guests:2,arrival:'2027-01-19',departure:'2027-01-23',stars:4,board:'Reggeli',price:50000}
const rows=[{...a,price:60000},a,{...a,city:'ROM',price:1000},{...a,guests:1,price:2000}]
assert.equal(pair(rows,'IST',a.arrival,a.departure,2,4,'Reggeli'),a)
assert(!pair(rows,'IST',a.arrival,a.departure,2,5,''))
assert(!pair(rows,'IST',a.arrival,a.departure,2,0,'Félpanzió'))
assert(!pair(rows,'IST',a.arrival,a.arrival,2,0,''))
assert.equal(new URL(hotelLink('Róma',a.arrival,a.departure,2)).searchParams.get('group_adults'),'2')
console.log('Stay tests OK')
