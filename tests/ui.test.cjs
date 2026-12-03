const test=require('node:test');const assert=require('node:assert/strict');const React=require('react');const {renderToStaticMarkup}=require('react-dom/server');const {event,withEnv}=require('./helpers.cjs');
const ReportView=require('@/components/ReportView').default;
const EventForm=require('@/components/EventForm').default;
const stamp='2026-09-22T10:00:00Z';const noop=()=>{};
function render(sources){return renderToStaticMarkup(React.createElement(ReportView,{report:{event:event(),conflicts:[],sources,suggestions:[],coverageGaps:[],checkedAt:stamp},preferences:{},recommendationBusy:false,recommendationDirty:true,onPreference:noop,onRecalculate:noop,onApply:noop,onEdit:noop,onRerun:noop}));}
function source(state,scope='event'){return {id:'test',name:'Test source',url:'https://example.org',state,scope,checkedAt:stamp};}
test('Current-only data cannot imply that future schedules were checked',()=>{const markup=render([source('checked','current')]);assert.match(markup,/Could not check this date/);assert.doesNotMatch(markup,/No overlap found in checked schedules/);});
test('Failed schedule checks do not render a clear-date headline',()=>{const markup=render([source('unavailable')]);assert.match(markup,/Could not check this date/);assert.match(markup,/Some checks are incomplete/);});
test('Successful empty schedule queries still state their limited meaning',()=>{const markup=render([source('checked')]);assert.match(markup,/No overlap found in checked schedules/);assert.match(markup,/does not confirm that the place is clear or safe/);});
test('Source information shows configuration state without serializing credentials',()=>withEnv({TOMTOM_API_KEY:'DO_NOT_LEAK_ABCDEF',GEOAPIFY_API_KEY:'DO_NOT_LEAK_123456'},async()=>{const markup=renderToStaticMarkup(React.createElement(require('@/app/sources/page').default));assert.match(markup,/Credential configured/);assert.doesNotMatch(markup,/DO_NOT_LEAK_/);}));
test('A new event form does not read the clock during its initial render',()=>{
  const NativeDate=global.Date;
  global.Date=class extends NativeDate {
    constructor(...args){if(args.length===0)throw new Error('Clock read during render');super(...args);}
    static now(){throw new Error('Clock read during render');}
  };
  try {
    const markup=renderToStaticMarkup(React.createElement(EventForm,{onSubmit:noop,isLoading:false}));
    assert.match(markup,/Choose date and time/);
    assert.match(markup,/<button[^>]*disabled=""[^>]*><span>Choose date and time/);
  } finally {global.Date=NativeDate;}
});
test('Editing an event retains its selected date in every server timezone',()=>{
  const previous=process.env.TZ;
  const outputs=[];
  try {
    for(const tz of ['UTC','Europe/Berlin','America/Los_Angeles']){
      process.env.TZ=tz;
      outputs.push(renderToStaticMarkup(React.createElement(EventForm,{onSubmit:noop,isLoading:false,initialData:{...event(),dateTime:'2026-12-04T13:30'}})));
    }
    assert.equal(outputs[0],outputs[1]);
    assert.equal(outputs[0],outputs[2]);
    assert.match(outputs[0],/4 Dec 2026, 13:30/);
    assert.doesNotMatch(outputs[0],/Choose date and time/);
  } finally {if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;}
});
