import { httpResource } from '@angular/common/http';
import { Service, computed } from '@angular/core';
import { toWidgetLoadState } from '../../shared/data-access/widget-load-state';
import { buildStelaApiUrl } from '../stela/stela-api-url';
import type { CurrentAccountResponseBody } from './current-account';

@Service()
export class CurrentAccountFacade {
	private readonly currentAccountResource = httpResource<CurrentAccountResponseBody>(() =>
		buildStelaApiUrl('/account/me'),
	);

	public readonly currentAccountLoadState = computed(() =>
		toWidgetLoadState(this.currentAccountResource, (responseBody) => responseBody.data),
	);
}
