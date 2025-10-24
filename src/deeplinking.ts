import { Linking } from 'react-native';

export type DeepLinkHandler = (url: string) => void;

export async function getInitialDeepLink(): Promise<string | null> {
  try {
    const url = await Linking.getInitialURL();
    return url ?? null;
  } catch {
    return null;
  }
}

export function subscribeToDeepLinks(handler: DeepLinkHandler) {
  const sub = Linking.addEventListener('url', ({ url }) => handler(url));
  return () => sub.remove();
}

