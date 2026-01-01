// App-specific Umi lifecycle configuration for app-b

// App-specific initial state
export async function getInitialState(): Promise<{ name: string }> {
  return { name: 'App B - Analytics Dashboard' };
}

// App-specific layout configuration
export const layout = () => {
  return {
    logo: 'https://img.alicdn.com/tfs/TB1YHEpwUT1gK0jSZFhXXaAtVXa-28-27.svg',
    menu: {
      locale: false,
    },
    title: 'App B',
  };
};

// App-specific error handling
export const dva = {
  config: {
    onError(err: Error) {
      console.error('App B Error:', err);
      // App-specific error handling logic
    },
  },
};
