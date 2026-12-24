import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { SearchDialog } from '@/components/layout/SearchDialog';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="top">
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <CartDrawer />
      <SearchDialog />
    </div>
  );
}
