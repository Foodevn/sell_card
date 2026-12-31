import { Link, type LoaderFunctionArgs, useLoaderData } from "react-router";

import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import type { ProductFormOptionsDto } from "@shared/models/dto/product.dto";
import { ProductForm } from "@/components/admin/product-form";
import { useTitle } from "@/hooks/use-title";
import { useAdminMessages } from "@/i18n/messages";
import { load } from "@/lib/api";

export const loader = ({ request }: LoaderFunctionArgs) => load<ProductFormOptionsDto>(request, API_ROUTES.adminProductOptions);

export function Component() {
  const { admin } = useAdminMessages();
  const options = useLoaderData<typeof loader>();
  useTitle(admin.title(admin.products.add));
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">
          {admin.admin} /{" "}
          <Link to={ROUTES.adminProducts} className="hover:underline">
            {admin.products.title}
          </Link>
        </p>
        <h1 className="mt-1 text-2xl leading-tight font-bold">{admin.products.add}</h1>
        <p className="mt-1 text-sm text-mute">{admin.product.newIntro}</p>
      </div>
      <div className="max-w-4xl">
        <ProductForm options={options} />
      </div>
    </>
  );
}
