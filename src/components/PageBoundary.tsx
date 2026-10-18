import { Component, type ReactNode } from 'react';
import { MissPage } from '../pages/MissPage';

interface Props {
  resetKey: string;
  onFault: (fault: boolean) => void;
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Keeps the header up when a page throws, and shows the match-abandoned note. */
export class PageBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(): void {
    this.props.onFault(true);
  }

  componentDidUpdate(prev: Props): void {
    if (prev.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
      this.props.onFault(false);
    }
  }

  retry = (): void => {
    this.setState({ error: null });
    this.props.onFault(false);
  };

  render() {
    if (this.state.error) return <MissPage kind="fault" onRetry={this.retry} />;
    return this.props.children;
  }
}
