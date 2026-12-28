import {reason} from '../app/fiok/alert-rule.ts'
import assert from 'node:assert/strict'
assert.equal(reason(0,100,75,90,null),null)
assert.equal(reason(1,100,100,115,null),'target')
assert.equal(reason(1,100,110,115,null),null)
assert.equal(reason(2,100,110,115,null),'drop')
assert.equal(reason(2,100,110,null,null),null)
assert.equal(reason(2,100,90,90,90),null)
assert.equal(reason(2,100,95,90,90),null)
assert.equal(reason(2,100,85,90,90),'target')
assert.equal(reason(2,100,0,90,null),null)
console.log('OK')
