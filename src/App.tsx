import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { Landing } from './views/Landing';
import type { ProductKey } from './views/Landing';
import { CategorySelect } from './views/CategorySelect';
import { DriverList } from './views/DriverList';
import { DriverDetail } from './views/DriverDetail';
import { Kayzen } from './views/Kayzen';
import { ChatBot } from './components/ChatBot';
import { COMMON_DRIVERS } from './data';
import type { DriverInfo } from './types';

type Screen =
  | { name: 'landing' }
  | { name: 'category'; product: ProductKey }
  | { name: 'common-drivers'; product: ProductKey }
  | { name: 'driver-detail'; product: ProductKey; driver: DriverInfo }
  | { name: 'kayzen'; product: ProductKey };

function Inner() {
  const [screen, setScreen] = useState<Screen>({ name: 'landing' });
  const goLanding = () => setScreen({ name: 'landing' });

  if (screen.name === 'landing') {
    return <Landing onSelect={(p) => setScreen({ name: 'category', product: p })} />;
  }

  return (
    <>
      {screen.name === 'category' && (
        <CategorySelect
          onBack={goLanding}
          onSelect={(c) => {
            if (c === 'common-drivers') setScreen({ name: 'common-drivers', product: screen.product });
            else if (c === 'kayzen') setScreen({ name: 'kayzen', product: screen.product });
          }}
        />
      )}

      {screen.name === 'common-drivers' && (
        <DriverList
          drivers={COMMON_DRIVERS}
          title="Common Drivers"
          subtitle="Scheduled drivers across the Product fleet — crontab, status, logs and RCA."
          breadcrumbs={[
            { label: 'Product', onClick: goLanding },
            { label: 'Common Drivers' },
          ]}
          onBack={() => setScreen({ name: 'category', product: screen.product })}
          onOpenDriver={(d) => setScreen({ name: 'driver-detail', product: screen.product, driver: d })}
        />
      )}

      {screen.name === 'driver-detail' && (
        <DriverDetail
          driver={screen.driver}
          breadcrumbs={[
            { label: 'Product', onClick: goLanding },
            { label: 'Common Drivers', onClick: () => setScreen({ name: 'common-drivers', product: screen.product }) },
            { label: screen.driver.label },
          ]}
          onBack={() => setScreen({ name: 'common-drivers', product: screen.product })}
        />
      )}

      {screen.name === 'kayzen' && (
        <Kayzen
          onBack={() => setScreen({ name: 'category', product: screen.product })}
          breadcrumbs={() => [
            { label: 'Product', onClick: goLanding },
            { label: 'Kayzen', onClick: () => setScreen({ name: 'category', product: screen.product }) },
          ]}
        />
      )}

      <ChatBot />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Inner />
    </ThemeProvider>
  );
}
