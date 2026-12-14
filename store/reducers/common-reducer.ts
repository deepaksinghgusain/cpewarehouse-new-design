import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface FooterTop {
	title?: string;
	sub_title?: string;
	button?: {
		href?: string;
		label?: string;
	};
}

interface FooterLink {
	href?: string;
	label?: string;
	icon?: {
		data?: {
			attributes?: {
				url?: string;
			};
		} | null;
	} | null;
}

interface FooterColumn {
	title?: string;
	item: FooterLink[];
}

interface FooterBottom {
	image?: {
		data?: {
			attributes?: {
				url?: string;
			};
		} | null;
	};
	copyright?: string;
}

interface CommonState {
	logoUrl: string | null;
	footerTop: FooterTop | null;
	footerMiddle: FooterColumn[] | null;
	footerBottom: FooterBottom | null;
	footerLoaded: boolean;
}

const initialState: CommonState = {
	logoUrl: null,
	footerTop: null,
	footerMiddle: null,
	footerBottom: null,
	footerLoaded: false,
};

const commonSlice = createSlice({
	name: "common",
	initialState,
	reducers: {
		setLogoUrl(state, action: PayloadAction<string>) {
			state.logoUrl = action.payload;
		},
		setFooterData(
			state,
			action: PayloadAction<{
				footerTop: FooterTop | null;
				footerMiddle: FooterColumn[] | null;
				footerBottom: FooterBottom | null;
			}>,
		) {
			state.footerTop = action.payload.footerTop;
			state.footerMiddle = action.payload.footerMiddle;
			state.footerBottom = action.payload.footerBottom;
			state.footerLoaded = true;
		},
	},
});

export const { setLogoUrl, setFooterData } = commonSlice.actions;
export default commonSlice.reducer;
