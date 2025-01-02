import Head from 'next/head';
import "../styles/globals.css";
import Header from './Header';

const Layout = ({ children, title }) => {
  return (
    <>
      <Head>
        <title>{`ARC | ${title}`}</title>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </Head>
      <Header />
      <main>{children}</main>
    </>
  );
};

export default Layout;