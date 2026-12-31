// SPDX-License-Identifier: GPL-3.0-or-later
/** L'adresse du studio, celle du site. Pas écrite en clair, à cause des robots. Une version modifiée met la sienne. */
export const contact = (): string => String.fromCharCode(...[70, 95, 85, 50, 48, 63, 19, 50, 22, 109, 96, 106, 91, 85, 89, 47, 57, 12, 69, 21, 110, 97].map((n, i) => n ^ (37 + i * 11 & 127)))
