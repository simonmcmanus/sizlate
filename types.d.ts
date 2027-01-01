declare module 'sizlate' {
  /** Changes what is there already: a function is given the old value and returns the new one. */
  type Change = { regex: RegExp; value: string } | ((oldValue: string) => string);
  type Attribute = string | number | boolean | null | undefined | Change;

  interface Update {
    /** Added to the classes that are there already. */
    className?: string | false | null | Change;
    /** Escaped. */
    innerText?: string | number | null | Change;
    /** Not escaped. */
    innerHTML?: string | number | null | Change;
    /** Selectors to apply inside this element. */
    selectors?: Selectors;
    /** Any other key is an attribute. null removes it. */
    [attribute: string]: Attribute | Selectors;
  }

  /** A string is escaped, and chooses the option of a <select>. false removes the element. An array repeats it. */
  type Value = string | number | boolean | null | undefined | Update | Value[];
  type Selectors = { [selector: string]: Value };

  interface Options {
    /** Reports selectors that match nothing, to the console or to a function. */
    warn?: boolean | ((message: string, path: string[]) => void);
  }

  /** On the server this returns html. In the browser a dom node is changed in place and returned. */
  function render(source: string, selectors?: Selectors | Selectors[] | null, options?: Options): string;
  function render<Node extends object>(source: Node, selectors?: Selectors | Selectors[] | null, options?: Options): Node | string;

  /** Turns { name: 'Ann' } into { '.name': 'Ann' }. */
  function classifyKeys<Data>(data: Data, options?: { classifyKeys?: boolean }): Data extends unknown[] ? Selectors[] : Selectors;
}
