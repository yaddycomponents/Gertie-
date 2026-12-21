import Surface from '../components/Surface'
import CountUp from '../components/Number'
import { AppShell, Panel, ListItem, Thread, Msg, Typed, Composing, Attach, Sent, Feature, Pill, Stat, Strike, Caption, Cursor } from '../kits/ui'
import { tokens } from '../theme'

const REPLY = 'Done. Your booking is moved to Friday at 10:00, and the new confirmation is attached.'

// A product moment drawn entirely from the interface kit, with an invented product:
// a switch is flipped, a customer email arrives, and the assistant answers it.
export default function UiScene() {
  return (
    <Surface width={1600}>
      <AppShell section="Inbox" title="Bookings">
        <div style={{ position: 'absolute', inset: 28, display: 'flex', gap: 24 }}>
          <Panel delay={0.3} style={{ width: 340, flex: 'none' }}>
            <ListItem initials="MC" name="Maya Chen" meta="09:12" preview="Can I move my booking to…" active delay={0.5}>
              <Pill delay={7.3} style={{ alignSelf: 'flex-start', marginTop: 4 }}>Replied</Pill>
            </ListItem>
            {[0, 1, 2, 3].map((n) => <ListItem key={n} delay={0.6 + n * 0.1} />)}
          </Panel>

          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', gap: 24 }}>
              <Thread subject="Move my booking to Friday" delay={0.6} style={{ flex: 1, minWidth: 0, alignSelf: 'flex-start' }}>
                <Msg initials="MC" name="Maya Chen" time="09:12" delay={1}>
                  Hi, something came up on Thursday. Can I move my booking to Friday morning?
                </Msg>
                <Msg ai name="Front Desk" time="09:12" delay={3.4}>
                  <Composing from={3.5} to={4.5} style={{ position: 'absolute', left: 0, top: 4 }} />
                  <Typed text={REPLY} start={4.5} cps={48} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 16 }}>
                    <Attach name="booking-friday.pdf" delay={6.5} />
                    <Sent delay={6.9} />
                  </div>
                </Msg>
              </Thread>

              <Panel title="Auto-reply" delay={0.9} style={{ width: 350, flex: 'none', alignSelf: 'flex-start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 18 }}>
                  <Feature title="Reschedules" sub="Move a booking on request" onAt={2.7} delay={1.2} />
                  <Feature title="Opening hours" sub="Answer from the calendar" onAt={8} delay={1.35} />
                  <Feature title="Refund status" sub="Look up and reply" onAt={8.5} delay={1.5} />
                </div>
              </Panel>
            </div>

            <Panel delay={9} style={{ flexDirection: 'row' }}>
              <Stat label="First reply" delay={9.2}><Strike from="3 h" to="4 s" at={9.7} /></Stat>
              <Stat label="Answered today" delay={9.35}><CountUp to={128} delay={9.5} /></Stat>
              <Stat label="Passed to a person" delay={9.5}><CountUp to={9} delay={9.65} /></Stat>
            </Panel>
          </div>
        </div>
        <Cursor path={[[1.7, 1010, 560], [2.6, 1438, 136], [7.4, 1438, 136], [7.9, 1438, 217], [8.4, 1438, 298]]} clicks={[2.7, 8, 8.5]} />
        <Caption delay={10.6}>Drawn from the interface kit. <span style={{ color: tokens.text.muted }}>No screenshots.</span></Caption>
      </AppShell>
    </Surface>
  )
}
