import { BreakpointObserver } from '@angular/cdk/layout';
import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatListItem, MatListItemIcon, MatListItemTitle, MatNavList } from '@angular/material/list';
import { type MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { CurrentAccountFacade } from '../account/current-account-facade';
import { MAIN_NAVIGATION_ITEMS } from './main-navigation-items';
import { NavigationAccountMenu } from './navigation-account-menu/navigation-account-menu';

export const HANDSET_LAYOUT_MEDIA_QUERY = '(max-width: 959.98px)';

@Component({
	selector: 'pw-app-shell',
	imports: [
		MatIcon,
		MatIconButton,
		MatListItem,
		MatListItemIcon,
		MatListItemTitle,
		MatNavList,
		MatSidenavModule,
		MatToolbar,
		NavigationAccountMenu,
		NgOptimizedImage,
		RouterLink,
		RouterLinkActive,
		RouterOutlet,
	],
	templateUrl: './app-shell.html',
	styleUrl: './app-shell.scss',
})
export class AppShell {
	protected readonly mainNavigationItems = MAIN_NAVIGATION_ITEMS;
	protected readonly currentAccountFacade = inject(CurrentAccountFacade);

	protected readonly isHandsetLayout = toSignal(
		inject(BreakpointObserver)
			.observe(HANDSET_LAYOUT_MEDIA_QUERY)
			.pipe(map((breakpointState) => breakpointState.matches)),
		{ initialValue: false },
	);

	protected closeNavigationDrawerOnHandset(navigationDrawer: MatSidenav): void {
		if (this.isHandsetLayout()) {
			void navigationDrawer.close();
		}
	}
}
