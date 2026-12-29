import {calendarAddDays,type CalendarEvent} from './calendar-model';

// RFC 5545 TEXT escapes, including newlines so arbitrary user program notes
// cannot create a new property, event or alarm. Strip unsupported controls.
export function escapeIcsText(value:string){
 return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
}
// Fold at a maximum of 75 UTF-8 octets including the continuation space,
// without splitting a multibyte character.
export function foldIcsLine(line:string){
 const encoder=new TextEncoder();const rows:string[]=[];let current='',bytes=0;
 for(const char of line){
  const size=encoder.encode(char).length;
  if(bytes+size>75){rows.push(current);current=' ';bytes=1;}
  current+=char;bytes+=size;
 }
 rows.push(current);return rows.join('\r\n');
}
const compactDate=(date:string)=>date.replace(/-/g,'');
const timestamp=(now:Date)=>now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
export type IcsOptions={includeAlarms:boolean;includeProgramNotes:boolean;now?:Date};
export function buildIcs(events:CalendarEvent[],options:IcsOptions){
 const stamp=timestamp(options.now??new Date());
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TravelVia//My TravelVia Calendar//HU','CALSCALE:GREGORIAN'];
 for(const event of events){
  const exclusive=calendarAddDays(event.end,1);if(!exclusive)continue;
  const text=(key:string,value:string)=>key+':'+escapeIcsText(value);
  lines.push('BEGIN:VEVENT',text('UID',event.uid),'DTSTAMP:'+stamp,'SEQUENCE:'+event.revision,
   'DTSTART;VALUE=DATE:'+compactDate(event.start),'DTEND;VALUE=DATE:'+compactDate(exclusive),
   text('SUMMARY',event.title),text('LOCATION',event.location),'CLASS:PRIVATE','TRANSP:TRANSPARENT');
  if(event.kind!=='program'||options.includeProgramNotes)lines.push(text('DESCRIPTION',event.description));
  if(options.includeAlarms&&event.alarmEligible)lines.push('BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY',text('DESCRIPTION',event.title),'END:VALARM');
  lines.push('END:VEVENT');
 }
 lines.push('END:VCALENDAR');
 return lines.map(foldIcsLine).join('\r\n')+'\r\n';
}
