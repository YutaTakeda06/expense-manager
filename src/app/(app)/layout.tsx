import AppShell from '@/components/layout/AppShell';

// (app) グループだけにサイドメニューを表示する
// ※フォルダ名の (app) は URL には含まれない
export default function AppLayout({ children }: LayoutProps<'/'>) {
  return <AppShell>{children}</AppShell>;
}
