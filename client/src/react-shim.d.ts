/// <reference types="react" />
/// <reference types="react-dom" />

declare module '*.tsx' {
  const Component: React.ComponentType<any>;
  export default Component;
}

declare module '*.jsx' {
  const Component: React.ComponentType<any>;
  export default Component;
}

// Global React namespace for JSX
declare global {
  namespace JSX {
    interface Element extends React.ReactElement<any, any> { }
    interface ElementClass extends React.Component<any> { }
    interface ElementAttributesProperty { props: {}; }
    interface ElementChildrenAttribute { children: {}; }
    interface IntrinsicAttributes extends React.Attributes { }
    interface IntrinsicClassAttributes<T> extends React.ClassAttributes<T> { }
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

export {};