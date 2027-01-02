import { useState } from 'react';
import { Alert, Button, Card, Container, Link, PageHeader, Stack, TextInput } from '../components';
import { wait } from './useLoad';

export interface LoginScreenProps {
  /** ログインの処理。失敗したら例外を投げる。成功した後の画面の移動も、ここで行う。 */
  signIn?: (values: { email: string; password: string }) => Promise<void>;
  resetHref?: string;
}

export function LoginScreen({ signIn = () => wait(), resetHref = '#' }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const emailError = /^\S+@\S+$/.test(email) ? undefined : 'メールアドレスを「name@example.com」の形で入力してください';
  const passwordError = password ? undefined : 'パスワードを入力してください';

  const submit = async () => {
    // 打っている途中では誤りを出さず、送信したときに初めて示す
    setChecked(true);
    if (emailError || passwordError) {
      document.getElementById(emailError ? 'login-email' : 'login-password')?.focus();
      return;
    }
    setSending(true);
    setFailed(false);
    try {
      await signIn({ email, password });
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <Container size="sm">
      <PageHeader title="ログイン" />
      <Card>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!sending) void submit();
          }}
        >
          <Stack>
            {failed && (
              <Alert variant="danger" title="ログインできませんでした">
                メールアドレスとパスワードを確かめて、もう一度お試しください。
              </Alert>
            )}
            <TextInput
              id="login-email"
              label="メールアドレス"
              type="email"
              autoComplete="username"
              required
              value={email}
              onValueChange={setEmail}
              error={checked ? emailError : undefined}
            />
            <TextInput
              id="login-password"
              label="パスワード"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onValueChange={setPassword}
              error={checked ? passwordError : undefined}
            />
            <Button type="submit" fullWidth loading={sending}>
              ログイン
            </Button>
            <Link href={resetHref}>パスワードを忘れた場合</Link>
          </Stack>
        </form>
      </Card>
    </Container>
  );
}
