// Emblema de Candil (llama sobre un libro abierto), sin el nombre. Sale de assets/logo-emblema.png.
// Por defecto es decorativo: el lector de pantalla lo ignora. Con `etiqueta` se anuncia.

import { Image } from 'react-native';

type Props = {
  tamano?: number;
  etiqueta?: string;
  testID?: string;
};

export function Logo({ tamano = 36, etiqueta, testID = 'logo' }: Props) {
  const decorativo = etiqueta === undefined;
  return (
    <Image
      source={require('../../../assets/logo-emblema.png')}
      style={{ width: tamano, height: tamano }}
      resizeMode="contain"
      testID={testID}
      accessibilityLabel={etiqueta}
      accessibilityElementsHidden={decorativo}
      importantForAccessibility={decorativo ? 'no-hide-descendants' : 'auto'}
    />
  );
}
