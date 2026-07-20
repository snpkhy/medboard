# React Best Practices — Code Examples (MedBoard)

Good/bad pairs for the rules in [SKILL.md](SKILL.md), using MedBoard's stack
(Next.js, MUI `styled()`, graphql-request via `lib/api/*`, `useI18n().t()`).

---

## Derive, Don't Store

```tsx
// BAD: storing derived state
const [fullName, setFullName] = useState('');
useEffect(() => {
  setFullName(`${firstName} ${lastName}`);
}, [firstName, lastName]);

// GOOD: compute during render
const fullName = `${firstName} ${lastName}`;
```

```tsx
// BAD: filtering in useEffect
const [visibleJobs, setVisibleJobs] = useState(jobs);
useEffect(() => {
  setVisibleJobs(jobs.filter((j) => j.status === status));
}, [jobs, status]);

// GOOD: compute (memoize only if the list is large / sort is heavy)
const visibleJobs = useMemo(() => jobs.filter((j) => j.status === status), [jobs, status]);
```

---

## Memoization — only when it pays

```tsx
// BAD: over-memoizing trivial work
const title = useMemo(() => `${t('jobs.openPositions')} (${count})`, [t, count]);
const onOpen = useCallback(() => setOpen(true), []);

// GOOD: memoize an actually expensive transform
const sortedJobs = useMemo(
  () => [...jobs].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
  [jobs],
);
```

---

## Render Factories

```tsx
// BAD: camelCase function returning JSX, called inline
const renderJobCard = (job: JobSummary) => <JobCard job={job} />;
return <div>{jobs.map((j) => renderJobCard(j))}</div>;

// GOOD: real component used as JSX
return (
  <div>
    {jobs.map((job) => (
      <JobCard key={job.id} job={job} />
    ))}
  </div>
);
```

---

## Inline Creation in JSX

```tsx
// BAD: new array each render breaks memoized children
<JobSortSelect options={['newest', 'salaryDesc', 'salaryAsc']} />

// GOOD: module-level constant
const SORT_OPTIONS = ['newest', 'salaryDesc', 'salaryAsc'] as const;
<JobSortSelect options={SORT_OPTIONS} />
```

```tsx
// BAD: inline style object each render
<div style={{ padding: '16px', background: '#fff' }}>

// GOOD: MUI styled() in styled.ts
// styled.ts
import { styled } from '@mui/material/styles';
export const Card = styled('div')(({ theme }) => ({
  padding: theme.spacing(2),
  background: theme.palette.background.paper,
}));
```

---

## Container / Presentational split (FSD)

```tsx
// BAD: fetching + rendering + 150 lines in one component
function JobsPage() {
  const { data, isLoading, error } = useJobs();
  if (isLoading) return <CircularProgress />;
  // ...huge render tree
}

// GOOD: route/widget orchestrates state; ui-kit renders props
function JobsView() {
  const { jobs, isLoading, error } = useJobs();
  if (isLoading) return <JobsLoading />;
  if (error) return <ErrorState message={getErrorMessage(error, t('jobs.loadError'))} />;
  if (!jobs.length) return <EmptyState title={t('jobs.noJobs')} />;
  return <JobList jobs={jobs} />;
}

function JobList({ jobs }: { jobs: JobSummary[] }) {
  return (
    <Grid>
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </Grid>
  );
}
```

---

## State colocation

```tsx
// BAD: search state at page level re-renders the whole page each keystroke
function JobsPage() {
  const [search, setSearch] = useState('');
  return (
    <>
      <JobFilters value={search} onChange={setSearch} />
      <JobList /> {/* re-renders on every keystroke */}
    </>
  );
}

// GOOD: keep search where it's used (or in URL search params)
function JobsPage() {
  return (
    <>
      <JobFiltersSection /> {/* owns its own state / reads searchParams */}
      <JobList />
    </>
  );
}
```

---

## Data fetching in a hook (graphql-request, not in the component)

```tsx
// BAD: calling the GraphQL client from the component body
function JobDetail({ id }: { id: string }) {
  const [job, setJob] = useState<JobDetail | null>(null);
  useEffect(() => {
    getJob(id).then(setJob); // no error/loading/cleanup handling
  }, [id]);
}

// GOOD: a custom hook in application/ owns loading/error/cleanup
function useJob(id: string) {
  const { t } = useI18n();
  const [state, setState] = useState({ job: null as JobDetail | null, isLoading: true, error: '' });
  useEffect(() => {
    let active = true;
    getJob(id)
      .then((job) => active && setState({ job, isLoading: false, error: '' }))
      .catch((err) => active && setState({ job: null, isLoading: false, error: getErrorMessage(err, t('jobs.loadError')) }));
    return () => {
      active = false;
    };
  }, [id, t]);
  return state;
}
```

---

## useEffect misuse

```tsx
// BAD: useEffect to run an action after a state flip
const onSubmit = () => setSubmitted(true);
useEffect(() => {
  if (submitted) {
    void createJob(form);
    setSubmitted(false);
  }
}, [submitted]);

// GOOD: do it in the handler
const onSubmit = async () => {
  try {
    await createJob(form);
    router.push('/dashboard');
  } catch (err) {
    setError(getErrorMessage(err, t('jobForm.errCreate')));
  }
};
```

---

## Early returns for UI states

```tsx
// BAD: nested ternaries
return isLoading ? <Spinner /> : error ? <Err /> : jobs.length ? <JobList jobs={jobs} /> : <Empty />;

// GOOD: early returns
if (isLoading) return <Spinner />;
if (error) return <ErrorState message={getErrorMessage(error, t('jobs.loadError'))} />;
if (!jobs.length) return <EmptyState title={t('jobs.noJobs')} />;
return <JobList jobs={jobs} />;
```

---

## Error boundaries (Next.js App Router)

```tsx
// MedBoard already has app/error.tsx. A segment error boundary is a client
// component that receives (error, reset):
'use client';
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <ErrorState
      title={t('common.somethingWrong')}
      action={<Button onClick={reset}>{t('common.retry')}</Button>}
    />
  );
}
// Note: boundaries do NOT catch errors in event handlers or async — use try/catch there.
```

---

## Key props

```tsx
// BAD: index key on a reorderable/filterable list
{jobs.map((job, i) => <JobCard key={i} job={job} />)}

// GOOD: stable id
{jobs.map((job) => <JobCard key={job.id} job={job} />)}

// GOOD: key on the Fragment when mapping fragments
{fields.map((f) => (
  <React.Fragment key={f.id}>
    <dt>{f.label}</dt>
    <dd>{f.value}</dd>
  </React.Fragment>
))}
```

---

## Conditional rendering gotcha

```tsx
// BAD: renders literal "0" when count is 0
{unreadCount && <Badge>{unreadCount}</Badge>}

// GOOD
{unreadCount > 0 && <Badge>{unreadCount}</Badge>}
```

---

## Accessibility

```tsx
// BAD: icon-only button, invisible to screen readers
<IconButton onClick={onSave}><BookmarkIcon /></IconButton>

// GOOD: labelled (and localized)
<IconButton onClick={onSave} aria-label={t('jobs.saveJob')}><BookmarkIcon /></IconButton>

// GOOD: field error wired up via MUI
<TextField error={!!error} helperText={error?.message} inputProps={{ 'aria-invalid': !!error }} />

// GOOD: live region for dynamic counts
<Typography aria-live="polite">{t('jobs.jobsFound', { count: jobs.length })}</Typography>
```

---

## Code splitting

```tsx
import dynamic from 'next/dynamic';

// Heavy, client-only widget loaded on demand
const ChatWindow = dynamic(() => import('../../widgets/ChatWindow').then((m) => m.ChatWindow), {
  ssr: false,
  loading: () => <CircularProgress />,
});
```
