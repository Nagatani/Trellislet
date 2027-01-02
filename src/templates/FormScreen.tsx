import { useEffect, useRef, useState } from 'react';
import {
  Alert, Button, DescriptionList, EmptyState, ErrorSummary, FormSection, NumberInput, PageHeader, RadioGroup, Stepper, Textarea, TextInput,
} from '../components';
import { wait } from './useLoad';
import './screens.css';

export interface Request {
  title: string;
  kind: string;
  amount: number | null;
  reason: string;
}

const EMPTY: Request = { title: '', kind: '備品', amount: null, reason: '' };
const KINDS = ['備品', '交通費', 'その他'].map((value) => ({ value, label: value }));
const STEPS = [
  { id: 'edit', label: '入力' },
  { id: 'confirm', label: '確認' },
  { id: 'done', label: '完了' },
];

/** 欄の id の順に確かめる。文には、何が足りないかと、どう直すかを書く。 */
const validate = ({ title, amount }: Request) => ({
  'request-title': title.trim() ? undefined : '件名を入力してください',
  'request-amount': amount ? undefined : '金額を 1 円以上で入力してください',
});

export interface FormScreenProps {
  /** 送信の処理。失敗したら例外を投げる。 */
  submit?: (request: Request) => Promise<void>;
}

export function FormScreen({ submit = () => wait() }: FormScreenProps) {
  const [step, setStep] = useState(0);
  const [request, setRequest] = useState(EMPTY);
  /** 確かめた回数。0 のうちは、誤りを出さない。 */
  const [checks, setChecks] = useState(0);
  const [summarized, setSummarized] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(step);

  // 段階が変わったら、読み上げとキーボード操作の起点も新しい内容へ移す
  useEffect(() => {
    if (shownStep.current !== step) bodyRef.current?.focus();
    shownStep.current = step;
  }, [step]);

  const set = (patch: Partial<Request>) => setRequest((prev) => ({ ...prev, ...patch }));
  const go = (next: number) => {
    setFailed(false);
    setStep(next);
  };
  const errors = validate(request);
  const shown: Partial<typeof errors> = checks > 0 ? errors : {};

  const confirm = () => {
    const wrong = Object.entries(errors).filter(([, error]) => error);
    if (wrong.length === 0) return go(1);
    setChecks(checks + 1);
    // 1 か所だけなら、まとめを読まずに直せるよう、その欄へ移る
    setSummarized(wrong.length > 1);
    if (wrong.length === 1) document.getElementById(wrong[0]![0])?.focus();
  };
  const send = async () => {
    setSending(true);
    setFailed(false);
    try {
      await submit(request);
      go(2);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="screen screen-medium">
      <PageHeader title="経費の申請" description="入力した内容を確かめてから、申請します。" />
      <Stepper steps={STEPS} current={step === 2 ? STEPS.length : step} onStepClick={step === 1 && !sending ? go : undefined} />
      <div ref={bodyRef} tabIndex={-1} role="group" aria-label={STEPS[step]!.label} className="screen-stack">
        {step === 0 && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              confirm();
            }}
          >
            {summarized && <ErrorSummary errors={shown} focusKey={checks} />}
            <FormSection title="申請の内容" requirement="required" headingLevel={2}>
              <TextInput
                id="request-title"
                label="件名"
                required
                value={request.title}
                onValueChange={(title) => set({ title })}
                error={shown['request-title']}
              />
              <RadioGroup label="種類" orientation="horizontal" options={KINDS} value={request.kind} onValueChange={(kind) => set({ kind })} />
              <NumberInput
                id="request-amount"
                label="金額"
                unit="円"
                min={0}
                required
                value={request.amount}
                onValueChange={(amount) => set({ amount })}
                error={shown['request-amount']}
              />
            </FormSection>
            <FormSection title="補足" requirement="optional" headingLevel={2}>
              <Textarea label="理由" value={request.reason} onValueChange={(reason) => set({ reason })} />
            </FormSection>
            <div className="screen-row">
              <Button type="submit">確認へ進む</Button>
            </div>
          </form>
        )}
        {step === 1 && (
          <>
            {failed && (
              <Alert variant="danger" title="申請できませんでした">
                入力した内容は残っています。時間をおいて、もう一度お試しください。
              </Alert>
            )}
            <DescriptionList
              items={[
                { term: '件名', description: request.title },
                { term: '種類', description: request.kind },
                { term: '金額', description: `${(request.amount ?? 0).toLocaleString('ja-JP')} 円` },
                { term: '理由', description: request.reason || 'なし' },
              ]}
            />
            <div className="screen-row">
              <Button loading={sending} onClick={() => void send()}>
                申請する
              </Button>
              <Button variant="outline" disabled={sending} onClick={() => go(0)}>
                入力に戻る
              </Button>
            </div>
          </>
        )}
        {step === 2 && (
          <EmptyState
            variant="outline"
            title="申請を受け付けました"
            description="承認されると、メールでお知らせします。"
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setRequest(EMPTY);
                  setChecks(0);
                  setSummarized(false);
                  go(0);
                }}
              >
                続けて申請する
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
