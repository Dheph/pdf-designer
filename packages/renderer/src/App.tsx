import { Toolbar } from './components/Toolbar';
import { Canvas } from './components/Canvas';
import { Inspector } from './components/Inspector';
import { ElementTree } from './components/ElementTree';
import { useKeyboard } from './hooks/useKeyboard';
import { useVsCodeMessaging } from './hooks/useVsCodeMessaging';
import './styles/index.css';

/**
 * Root application component.
 *
 * Layout:
 * ┌──────────────────────────────────────────────┐
 * │                  Toolbar                     │
 * ├────────┬─────────────────────────┬───────────┤
 * │Element │                         │ Inspector │
 * │ Tree   │       Canvas            │  Panel    │
 * │        │                         │           │
 * └────────┴─────────────────────────┴───────────┘
 */
export function App() {
  useKeyboard();
  const { requestSave, requestGenerate } = useVsCodeMessaging();

  return (
    <div className="app">
      <Toolbar onSave={requestSave} onGenerate={requestGenerate} />
      <div className="app-body">
        <ElementTree />
        <div className="app-canvas">
          <Canvas />
        </div>
        <Inspector />
      </div>
    </div>
  );
}
