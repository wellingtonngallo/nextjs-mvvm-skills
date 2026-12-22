# Exemplo: tela de clientes

## Árvore

```
src/screens/Customers/List/
  index.tsx
  page/CustomersList.page.tsx
  model/CustomersList.model.ts
  view/CustomersList.view.tsx
  components/CustomerRow/CustomerRow.tsx
  components/DeleteCustomerButton/DeleteCustomerButton.tsx
  components/DeleteCustomerButton/DeleteCustomerButton.model.ts
```

## index.tsx

```tsx
export { CustomersListPage as default } from "./page/CustomersList.page";
```

## page (Server Component)

```tsx
import { CustomerService } from "@/services/Customers/CustomerService.server";
import { customersListModel } from "../model/CustomersList.model";
import { CustomersListView } from "../view/CustomersList.view";

export const CustomersListPage = async () => {
  const customers = await CustomerService.list();

  return <CustomersListView {...customersListModel({ customers })} />;
};
```

## model (tela de servidor: função pura)

```ts
import type { ICustomersListModelProps } from "@/interfaces/customer/ICustomer";

export const customersListModel = ({ customers }: ICustomersListModelProps) => ({
  customers: [...customers].sort((first, second) => first.name.localeCompare(second.name)),
  isEmpty: customers.length === 0,
});
```

## view (só UI)

```tsx
import type { customersListModel } from "../model/CustomersList.model";
import { CustomerRow } from "../components/CustomerRow/CustomerRow";

type CustomersListViewProps = ReturnType<typeof customersListModel>;

export const CustomersListView = ({ customers, isEmpty }: CustomersListViewProps) => {
  if (isEmpty) {
    return <p>Nenhum cliente ainda.</p>;
  }

  return (
    <ul>
      {customers.map((customer) => (
        <CustomerRow key={customer.id} customer={customer} />
      ))}
    </ul>
  );
};
```

## componente interativo: .model.ts + .tsx

```ts
// DeleteCustomerButton.model.ts
"use client";

import { useTransition } from "react";
import { deleteCustomerAction } from "@/api/customers/deleteCustomerAction";

export const useDeleteCustomerButtonModel = (customerId: string) => {
  const [isPending, startTransition] = useTransition();

  const remove = () => {
    startTransition(async () => {
      await deleteCustomerAction(customerId);
    });
  };

  return { isPending, remove };
};
```

```tsx
// DeleteCustomerButton.tsx
"use client";

import { Button } from "flowbite-react";
import type { IDeleteCustomerButtonProps } from "@/interfaces/customer/ICustomer";
import { useDeleteCustomerButtonModel } from "./DeleteCustomerButton.model";

export const DeleteCustomerButton = ({ customerId }: IDeleteCustomerButtonProps) => {
  const { isPending, remove } = useDeleteCustomerButtonModel(customerId);

  return (
    <Button color="red" size="sm" disabled={isPending} onClick={remove}>
      Apagar
    </Button>
  );
};
```

Note que o `"use client"` ficou só no botão; a tela inteira continua no servidor.
