import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import type { WidgetLoadStatus } from '../../data-access/widget-load-state';

@Component({
	selector: 'pw-widget-card',
	imports: [MatButton, MatCard, MatIcon, MatProgressBar],
	templateUrl: './widget-card.html',
	styleUrl: './widget-card.scss',
})
export class WidgetCard {
	public readonly icon = input.required<string>();
	public readonly heading = input.required<string>();
	public readonly subheading = input<string>('');
	public readonly loadStatus = input.required<WidgetLoadStatus>();
	public readonly errorMessage = input.required<string>();
	public readonly retryRequested = output();
}
