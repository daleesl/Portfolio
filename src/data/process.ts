export type ProcessStep = {
  title: string
  text: string
  command: string
}

// the "how i work" steps, in order; each needs a matching drawing in lib/processDrawings.ts
export const processSteps: ProcessStep[] = [
  { title: 'Understand', command: 'ask --who --why', text: 'I start with the problem: who has it, and what done looks like.' },
  { title: 'Plan', command: 'plan --scope', text: 'I break the idea into features and decide what comes first.' },
  { title: 'Design', command: 'design --screens', text: 'I sketch the screens and flows before writing code.' },
  { title: 'Build', command: 'git commit -m "small steps"', text: 'I build in small working pieces, so problems show up early.' },
  { title: 'Test', command: 'test --real-use', text: 'I try the paths people will actually use, and the ways they can break.' },
  { title: 'Deploy', command: 'deploy --prod', text: 'I put it online or on a device and check that it behaves there too.' },
  { title: 'Improve', command: 'git log --feedback', text: 'I listen to feedback, fix what shows up and keep learning from it.' },
]
