// App-specific Umi lifecycle configuration for app-a

// App-specific initial state
export async function getInitialState(): Promise<{ name: string }> {
  return { name: 'App A - Multi-App Demo' };
}

// App-specific layout configuration
export const layout = () => {
  return {
    logo: 'https://img.alicdn.com/tfs/TB1YHEpwUT1gK0jSZFhXXaAtVXa-28-27.svg',
    menu: {
      locale: false,
    },
    title: 'App A',
  };
};

// App-specific error handling
export const dva = {
  config: {
    onError(err: Error) {
      console.error('App A Error:', err);
      // App-specific error handling logic
    },
  },
};
